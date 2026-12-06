// JWT(jose) 서명·검증과 세션 쿠키. 쿠키는 httpOnly — 화면 JS 는 토큰을 읽지 못한다.
import { SignJWT, jwtVerify } from "jose";
import type { NextRequest, NextResponse } from "next/server";

import { getJwtSecret, isProduction } from "@/lib/config";
import { ConfigError } from "@/lib/errors";
import { tokenPayloadSchema, type TokenPayload } from "@/lib/schemas/auth";

export const COOKIE_NAME = "wk_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8시간 — 레거시 관리자 세션 200분보다 길게, 하루 업무 단위
const ISSUER = "well-known";

export async function signToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

/** 서명·만료·형태가 모두 맞으면 payload, 아니면 null. JWT_SECRET 누락은 ConfigError 로 던진다. */
export async function verifyToken(token: string): Promise<TokenPayload | null> {
  const secret = getJwtSecret(); // ConfigError 는 호출자에게 그대로 올라간다 (→ 500)
  try {
    const { payload } = await jwtVerify(token, secret, { issuer: ISSUER, algorithms: ["HS256"] });
    const parsed = tokenPayloadSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch (error) {
    if (error instanceof ConfigError) throw error;
    return null;
  }
}

export async function getUserFromRequest(request: NextRequest): Promise<TokenPayload | null> {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  return token ? verifyToken(token) : null;
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(COOKIE_NAME, "", { httpOnly: true, secure: isProduction(), sameSite: "lax", path: "/", maxAge: 0 });
}
