import type { NextRequest } from "next/server";

import { jsonData, jsonError, readJsonBody, toErrorResponse, validationError } from "@/lib/api-error";
import { resolveRole } from "@/lib/auth-role";
import { setSessionCookie, signToken } from "@/lib/jwt";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { loginSchema, type CurrentUser } from "@/lib/schemas/auth";

const TAG = "POST /api/auth/login";
const INVALID_CREDENTIALS = "아이디 또는 비밀번호가 올바르지 않습니다.";

// POST /api/auth/login — 로그인 (PUBLIC_PATHS). 계정 존재 여부를 응답으로 구분하지 않는다.
export async function POST(request: NextRequest) {
  try {
    const read = await readJsonBody(request, TAG);
    if (!read.ok) return jsonError(400, "요청 형식이 올바르지 않습니다.");

    const parsed = loginSchema.safeParse(read.body);
    if (!parsed.success) return validationError(parsed.error);

    const account = await prisma.user.findUnique({ where: { loginId: parsed.data.loginId } });
    const valid = account?.isActive === true && (await verifyPassword(parsed.data.password, account.passwordHash));
    if (!account || !valid) return jsonError(401, INVALID_CREDENTIALS);

    const role = resolveRole(account.roleCode, account.userType);
    if (!role) return jsonError(403, "권한이 없습니다.");

    await prisma.user.update({ where: { id: account.id }, data: { lastLoginAt: new Date() } });

    const token = await signToken({
      userId: account.id,
      loginId: account.loginId,
      name: account.name,
      userType: account.userType,
      authRole: account.roleCode,
      twoFactor: "none", // 2FA 를 켜면 "pending" 으로 발급하고 /api/auth/2fa/verify 에서 "verified" 로 바꾼다.
    });

    const user: CurrentUser = {
      userId: account.id,
      loginId: account.loginId,
      name: account.name,
      userType: account.userType,
      role,
    };
    const response = jsonData(user);
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    return toErrorResponse(TAG, error);
  }
}
