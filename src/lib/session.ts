// 서버 컴포넌트용 세션 조회. React cache() 로 요청당 한 번만 검증한다.
// 페이지는 proxy(/api 전용)를 거치지 않으므로 쿠키를 직접 검증한다.
import { cookies } from "next/headers";
import { cache } from "react";

import { resolveRole } from "@/lib/auth-role";
import { COOKIE_NAME, verifyToken } from "@/lib/jwt";
import type { CurrentUser } from "@/lib/schemas/auth";

export const getSessionUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  // 2FA 를 끝내지 않은 세션은 화면에서 비로그인으로 본다.
  if (!payload || payload.twoFactor === "pending") return null;
  const role = resolveRole(payload.authRole, payload.userType);
  if (!role) return null;
  return { userId: payload.userId, loginId: payload.loginId, name: payload.name, userType: payload.userType, role };
});
