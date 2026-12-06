// Route Handler 용 인증·권한. proxy 가 넣은 X-User-* 헤더만 믿는다
// (proxy 는 클라이언트가 보낸 X-User-* 를 가장 먼저 지운다 — guard G5).
import type { NextResponse } from "next/server";

import { jsonError } from "@/lib/api-error";
import type { MenuCode } from "@/lib/menu-codes";
import { prisma } from "@/lib/prisma";
import { currentUserSchema, type CurrentUser } from "@/lib/schemas/auth";
import type { MenuAction } from "@/lib/schemas/common";
import { USER_HEADER } from "@/lib/user-headers";

export interface MenuPermission {
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

const NO_PERMISSION: MenuPermission = { canRead: false, canCreate: false, canUpdate: false, canDelete: false };

/** proxy 가 주입한 헤더 → 사용자. 형태가 맞지 않으면 null. 이름은 비 ASCII 라 URI 인코딩되어 있다. */
export function getUserFromHeaders(headers: Headers): CurrentUser | null {
  const rawName = headers.get(USER_HEADER.NAME);
  let name = "";
  try {
    name = rawName ? decodeURIComponent(rawName) : "";
  } catch {
    return null;
  }
  const parsed = currentUserSchema.safeParse({
    userId: Number(headers.get(USER_HEADER.ID)),
    loginId: headers.get(USER_HEADER.LOGIN_ID),
    name,
    userType: headers.get(USER_HEADER.TYPE),
    role: headers.get(USER_HEADER.ROLE),
  });
  return parsed.success ? parsed.data : null;
}

/** 역할 × 메뉴 권한. 행이 없거나 역할·메뉴가 비활성이면 전부 false (fail-closed). */
export async function resolveMenuPermission(roleCode: string, menuCode: MenuCode): Promise<MenuPermission> {
  const row = await prisma.roleMenuPermission.findUnique({
    where: { roleCode_menuCode: { roleCode, menuCode } },
    include: { role: { select: { isActive: true } }, menu: { select: { isActive: true } } },
  });
  if (!row || !row.role.isActive || !row.menu.isActive) return NO_PERMISSION;
  return { canRead: row.canRead, canCreate: row.canCreate, canUpdate: row.canUpdate, canDelete: row.canDelete };
}

export function hasAction(permission: MenuPermission, action: MenuAction): boolean {
  switch (action) {
    case "read":
      return permission.canRead;
    case "create":
      return permission.canCreate;
    case "update":
      return permission.canUpdate;
    case "delete":
      return permission.canDelete;
  }
}

/** 로그인만 확인한다. 메뉴와 무관한 API(내 정보 등)에서만 쓴다 — guard G1 허용 목록 참고. */
export function requireAuth(headers: Headers): { user: CurrentUser } | NextResponse {
  const user = getUserFromHeaders(headers);
  if (!user) return jsonError(401, "로그인이 필요합니다.");
  return { user };
}

/** 모든 비공개 Route Handler 가 호출한다 (guard G1). 401 미인증 / 403 권한 없음. */
export async function requireMenuPermission(
  headers: Headers,
  menuCode: MenuCode,
  action: MenuAction,
): Promise<{ user: CurrentUser; permission: MenuPermission } | NextResponse> {
  const user = getUserFromHeaders(headers);
  if (!user) return jsonError(401, "로그인이 필요합니다.");
  const permission = await resolveMenuPermission(user.role, menuCode);
  if (!hasAction(permission, action)) return jsonError(403, "권한이 없습니다.");
  return { user, permission };
}

export const isInternalUser = (user: CurrentUser): boolean => user.userType === "ADMIN";
