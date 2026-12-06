// 초기 데이터: 역할, 메뉴, 역할×메뉴 매트릭스, 최초 관리자 계정. 여러 번 돌려도 같은 결과(upsert).
//   pnpm db:seed   (Prisma 7 은 migrate 뒤에 시드를 자동으로 돌리지 않는다)
// 주의: 매트릭스를 기본값으로 되돌린다. 권한 관리 화면이 생긴 뒤 운영 DB 에서는 돌리지 않는다.
// scripts/ 는 guard G4 허용 목록 — 여기서는 PrismaClient 를 직접 만든다.
import "dotenv/config";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import { PrismaClient } from "@/generated/prisma/client";
import { AUTH_ROLE, AUTH_ROLE_LABEL, type AuthRole } from "@/lib/auth-role";
import { ADMIN_MENU, MENU_GROUPS, MENUS, type MenuCode } from "@/lib/menu-codes";
import { hashPassword } from "@/lib/password";

function env(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`환경변수 ${key} 가 필요합니다.`);
  return value;
}

// 레거시 근거는 src/lib/auth-role.ts 머리 주석. 이름은 AUTH_ROLE_LABEL 과 같게 둔다.
const ROLES: { code: AuthRole; name: string; description: string }[] = [
  { code: AUTH_ROLE.SUPER_ADMIN, name: AUTH_ROLE_LABEL.SUPER_ADMIN, description: "모든 메뉴 전체 권한 (레거시 관리자 권한코드 99)" },
  {
    code: AUTH_ROLE.ADMIN,
    name: AUTH_ROLE_LABEL.ADMIN,
    description: "운영 메뉴 전체 권한, 관리자 계정·권한·메뉴는 조회만 (레거시 관리자 권한코드 95)",
  },
  {
    code: AUTH_ROLE.CP_MANAGER,
    name: AUTH_ROLE_LABEL.CP_MANAGER,
    description: "자기 업체(CP)의 회원·검사·결제 조회 (레거시 업체별 관리자, Manager 구분)",
  },
  {
    code: AUTH_ROLE.PIA_VIEWER,
    name: AUTH_ROLE_LABEL.PIA_VIEWER,
    description: "검사회원 관리 조회만 (레거시 nonghyup 계정 하드코딩 대체)",
  },
  { code: AUTH_ROLE.MEMBER, name: AUTH_ROLE_LABEL.MEMBER, description: "사용자 사이트 회원. 관리자 메뉴 권한 없음" },
];

type Crud = { canRead: boolean; canCreate: boolean; canUpdate: boolean; canDelete: boolean };
const ALL: Crud = { canRead: true, canCreate: true, canUpdate: true, canDelete: true };
const READ: Crud = { canRead: true, canCreate: false, canUpdate: false, canDelete: false };

// 운영 관리자는 자기보다 높은 권한을 만들 수 없게 계정·권한·메뉴를 조회만 한다
// (레거시도 권한 목록에서 자기 권한코드 이하만 고를 수 있었다 — admin_member.asp).
const ADMIN_READ_ONLY = new Set<MenuCode>([ADMIN_MENU.ADMIN_ACCOUNT, ADMIN_MENU.ROLE_PERMISSION, ADMIN_MENU.MENU]);
// 업체 관리자: 레거시에서 CP 범위 제한(useCP=False)이 들어 있던 조회 화면들.
const CP_MANAGER_READ = new Set<MenuCode>([
  ADMIN_MENU.DASHBOARD,
  ADMIN_MENU.MEMBER,
  ADMIN_MENU.PIA_TEST,
  ADMIN_MENU.PIA_STATS,
  ADMIN_MENU.SETTLEMENT,
  ADMIN_MENU.BOOK_SETTLEMENT,
]);
const PIA_VIEWER_READ = new Set<MenuCode>([ADMIN_MENU.DASHBOARD, ADMIN_MENU.PIA_TEST]);

/** 역할별 기본 매트릭스. null 이면 행을 두지 않는다(= 권한 없음). */
function matrixFor(role: AuthRole, menu: MenuCode): Crud | null {
  switch (role) {
    case AUTH_ROLE.SUPER_ADMIN:
      return ALL;
    case AUTH_ROLE.ADMIN:
      return ADMIN_READ_ONLY.has(menu) ? READ : ALL;
    case AUTH_ROLE.CP_MANAGER:
      return CP_MANAGER_READ.has(menu) ? READ : null;
    case AUTH_ROLE.PIA_VIEWER:
      return PIA_VIEWER_READ.has(menu) ? READ : null;
    case AUTH_ROLE.MEMBER:
      return null;
  }
}

async function main() {
  const adapter = new PrismaMariaDb({
    host: env("DB_HOST"),
    port: Number(process.env.DB_PORT ?? "3306"),
    user: env("DB_USER"),
    password: env("DB_PASSWORD"),
    database: env("DB_NAME"),
  });
  const prisma = new PrismaClient({ adapter });

  try {
    for (const role of ROLES) {
      await prisma.role.upsert({
        where: { code: role.code },
        create: role,
        update: { name: role.name, description: role.description },
      });
    }

    for (const group of MENU_GROUPS) {
      await prisma.menu.upsert({
        where: { code: group.code },
        create: { code: group.code, name: group.name, sortOrder: group.sortOrder },
        update: { name: group.name, sortOrder: group.sortOrder },
      });
    }
    for (const menu of MENUS) {
      const data = { name: menu.name, path: menu.path, parentCode: menu.parentCode, sortOrder: menu.sortOrder, isActive: true };
      await prisma.menu.upsert({ where: { code: menu.code }, create: { code: menu.code, ...data }, update: data });
    }

    // 코드 정의에서 빠진 메뉴(예: 예전 CP_BRANCH)는 지우지 않고 비활성화한다 — 권한 판정이 fail-closed 로 거부한다.
    const definedMenuCodes = [...MENU_GROUPS.map((group) => group.code), ...MENUS.map((menu) => menu.code)];
    const retired = await prisma.menu.updateMany({
      where: { code: { notIn: definedMenuCodes }, isActive: true },
      data: { isActive: false },
    });

    let permissionRows = 0;
    let removedRows = 0;
    for (const role of ROLES) {
      for (const menu of MENUS) {
        const crud = matrixFor(role.code, menu.code);
        if (!crud) {
          // 기본 매트릭스에서 빠진 칸은 행을 지워 「권한 없음」으로 되돌린다.
          const { count } = await prisma.roleMenuPermission.deleteMany({ where: { roleCode: role.code, menuCode: menu.code } });
          removedRows += count;
          continue;
        }
        await prisma.roleMenuPermission.upsert({
          where: { roleCode_menuCode: { roleCode: role.code, menuCode: menu.code } },
          create: { roleCode: role.code, menuCode: menu.code, ...crud },
          update: crud,
        });
        permissionRows += 1;
      }
    }

    const loginId = env("SEED_ADMIN_LOGIN_ID");
    const existing = await prisma.user.findUnique({ where: { loginId } });
    if (!existing) {
      await prisma.user.create({
        data: {
          loginId,
          passwordHash: await hashPassword(env("SEED_ADMIN_PASSWORD")),
          name: "최고 관리자",
          userType: "ADMIN",
          roleCode: AUTH_ROLE.SUPER_ADMIN,
        },
      });
    }

    console.log(
      `[seed] 역할 ${ROLES.length}, 메뉴 ${MENU_GROUPS.length + MENUS.length} (비활성화 ${retired.count}), 권한 ${permissionRows} (회수 ${removedRows}), 관리자 ${existing ? "유지" : "생성"} (${loginId})`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("[seed] 실패:", error);
  process.exit(1);
});
