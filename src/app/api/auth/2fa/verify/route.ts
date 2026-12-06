import { NextResponse, type NextRequest } from "next/server";

import { jsonError, toErrorResponse } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";

// POST /api/auth/2fa/verify — 2단계 인증 확인. 레거시에 2FA 가 없어 아직 쓰지 않는다 (OTP_SECRET 필요).
export async function POST(request: NextRequest) {
  try {
    const auth = requireAuth(request.headers);
    if (auth instanceof NextResponse) return auth;
    return jsonError(501, "2단계 인증은 아직 지원하지 않습니다.");
  } catch (error) {
    return toErrorResponse("POST /api/auth/2fa/verify", error);
  }
}
