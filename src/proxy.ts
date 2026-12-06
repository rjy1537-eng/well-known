// API 인증 경계. Next 16 에서 middleware.ts 가 proxy.ts 로 이름이 바뀌었다 (런타임 nodejs 고정).
// 순서: X-User-* 삭제(G5) → 공개 경로 분류 → JWT 검증(401 / 2FA 403 / ConfigError 500) → 역할 결정 → 헤더 주입.
// 페이지 보호는 여기가 아니라 서버 컴포넌트 가드(rbac-guard.ts)가 맡는다.
import { NextResponse, type NextRequest } from "next/server";

import { resolveRole } from "@/lib/auth-role";
import { ConfigError } from "@/lib/errors";
import { getUserFromRequest } from "@/lib/jwt";
import type { TokenPayload } from "@/lib/schemas/auth";
import { USER_HEADER, USER_HEADER_NAMES } from "@/lib/user-headers";

/** 인증 없이 통과하는 경로 (정확 일치). 줄마다 공개 이유를 적는다 — guard G1 이 이 목록을 읽는다. */
const PUBLIC_PATHS: readonly string[] = [
  "/api/auth/login", // 로그인 자체
  "/api/auth/logout", // 만료된 토큰으로도 쿠키를 지울 수 있어야 한다
  "/api/health", // 배포 헬스체크 (Jenkins, docker)
  "/api/openapi", // API 스펙 — 운영에서는 route 가 404 를 돌려준다
];

/** 비회원도 조회 가능한 GET. 토큰이 있으면 사용자 헤더를 넣고, 없으면 비회원으로 통과. 아직 없다. */
const PUBLIC_GET_PATTERNS: readonly RegExp[] = [];

/** 2FA 를 끝내지 않은 세션도 허용하는 경로 */
const TWO_FACTOR_PATHS: readonly string[] = ["/api/auth/me", "/api/auth/2fa/verify"];

function stripUserHeaders(source: Headers): Headers {
  const headers = new Headers(source);
  for (const name of USER_HEADER_NAMES) headers.delete(name);
  return headers;
}

function json(status: number, error: string): NextResponse {
  return NextResponse.json({ error }, { status });
}

/** 역할이 정해지지 않으면 false (fail-closed). */
function injectUserHeaders(headers: Headers, user: TokenPayload): boolean {
  const role = resolveRole(user.authRole, user.userType);
  if (!role) return false;
  headers.set(USER_HEADER.ID, String(user.userId));
  headers.set(USER_HEADER.LOGIN_ID, user.loginId);
  headers.set(USER_HEADER.NAME, encodeURIComponent(user.name)); // 헤더는 ASCII 만 허용
  headers.set(USER_HEADER.TYPE, user.userType);
  headers.set(USER_HEADER.ROLE, role);
  return true;
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const headers = stripUserHeaders(request.headers);
  const { pathname } = request.nextUrl;
  const next = () => NextResponse.next({ request: { headers } });

  if (PUBLIC_PATHS.includes(pathname)) return next();

  try {
    const user = await getUserFromRequest(request);

    if (request.method === "GET" && PUBLIC_GET_PATTERNS.some((pattern) => pattern.test(pathname))) {
      if (user && user.twoFactor !== "pending") injectUserHeaders(headers, user);
      return next();
    }

    if (!user) return json(401, "로그인이 필요합니다.");
    if (user.twoFactor === "pending" && !TWO_FACTOR_PATHS.includes(pathname)) {
      return json(403, "2단계 인증을 완료하세요.");
    }
    if (!injectUserHeaders(headers, user)) return json(403, "권한이 없습니다.");
    return next();
  } catch (error) {
    if (error instanceof ConfigError) {
      console.error("[proxy] 설정 오류:", error.message);
      return json(500, "서버 설정 오류가 발생했습니다.");
    }
    throw error;
  }
}

export const config = {
  matcher: "/api/:path*",
};
