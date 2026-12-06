import { NextResponse, type NextRequest } from "next/server";

import { jsonData, toErrorResponse } from "@/lib/api-error";
import { requireAuth } from "@/lib/auth";

// GET /api/auth/me — 현재 로그인 사용자. 메뉴와 무관해 requireAuth 만 쓴다 (guard G1 AUTH_ONLY).
export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request.headers);
    if (auth instanceof NextResponse) return auth;
    return jsonData(auth.user);
  } catch (error) {
    return toErrorResponse("GET /api/auth/me", error);
  }
}
