// page.tsx 용 가드 (Server Component). 미인증 → /login, 권한 없음 → fallback.
import { redirect } from "next/navigation";

import { hasAction, resolveMenuPermission } from "@/lib/auth";
import { MENU_GROUPS, MENUS, type MenuCode } from "@/lib/menu-codes";
import { prisma } from "@/lib/prisma";
import type { CurrentUser } from "@/lib/schemas/auth";
import type { MenuAction } from "@/lib/schemas/common";
import { getSessionUser } from "@/lib/session";

interface PageGuardOptions {
  /** 권한이 없을 때 보낼 곳 */
  fallback?: string;
  /** 비로그인도 볼 수 있는 화면이면 true (그때는 null 을 돌려준다) */
  allowAnonymous?: boolean;
}

export async function requirePageMenuPermission(
  menuCode: MenuCode,
  action: MenuAction,
  options: PageGuardOptions & { allowAnonymous: true },
): Promise<CurrentUser | null>;
export async function requirePageMenuPermission(
  menuCode: MenuCode,
  action: MenuAction,
  options?: PageGuardOptions,
): Promise<CurrentUser>;
export async function requirePageMenuPermission(
  menuCode: MenuCode,
  action: MenuAction,
  options: PageGuardOptions = {},
): Promise<CurrentUser | null> {
  const user = await getSessionUser();
  if (!user) {
    if (options.allowAnonymous) return null;
    redirect("/login");
  }
  const permission = await resolveMenuPermission(user.role, menuCode);
  if (!hasAction(permission, action)) redirect(options.fallback ?? "/forbidden");
  return user;
}

export interface AdminNavGroup {
  code: string;
  name: string;
  items: { code: MenuCode; name: string; path: string | null }[];
}

/** 이 역할이 읽을 수 있는 관리자 메뉴를 그룹별로. admin/layout.tsx 의 1차 가드와 메뉴 표시에 쓴다. */
export async function getReadableAdminMenus(roleCode: string): Promise<AdminNavGroup[]> {
  const rows = await prisma.roleMenuPermission.findMany({
    where: { roleCode, canRead: true, role: { isActive: true }, menu: { isActive: true } },
    select: { menuCode: true, menu: { select: { name: true, path: true } } },
  });
  const readable = new Map(rows.map((row) => [row.menuCode, row.menu]));
  return MENU_GROUPS.map((group) => ({
    code: group.code,
    name: group.name,
    items: MENUS.filter((menu) => menu.parentCode === group.code && readable.has(menu.code))
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((menu) => {
        const row = readable.get(menu.code);
        return { code: menu.code, name: row?.name ?? menu.name, path: row?.path ?? null };
      }),
  })).filter((group) => group.items.length > 0);
}
