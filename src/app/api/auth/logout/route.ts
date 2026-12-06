import { jsonData, toErrorResponse } from "@/lib/api-error";
import { clearSessionCookie } from "@/lib/jwt";

// POST /api/auth/logout — 세션 쿠키 삭제 (PUBLIC_PATHS: 만료된 토큰으로도 호출할 수 있어야 한다)
export async function POST() {
  try {
    const response = jsonData({ loggedOut: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return toErrorResponse("POST /api/auth/logout", error);
  }
}
