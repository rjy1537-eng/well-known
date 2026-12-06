import { z } from "@/lib/zod";

import { userTypeSchema } from "@/lib/schemas/common";

export const loginSchema = z.object({
  loginId: z.string().trim().min(1, "아이디를 입력하세요.").max(50),
  password: z.string().min(1, "비밀번호를 입력하세요.").max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const twoFactorStateSchema = z.enum(["none", "pending", "verified"]);

/** JWT payload. 검증된 서명이라도 형태는 safeParse 로 다시 확인한다. */
export const tokenPayloadSchema = z.object({
  userId: z.number().int().positive(),
  loginId: z.string().min(1),
  name: z.string(),
  userType: userTypeSchema,
  authRole: z.string().nullable(),
  twoFactor: twoFactorStateSchema,
});
export type TokenPayload = z.infer<typeof tokenPayloadSchema>;

/** API 응답용 현재 사용자 */
export const currentUserSchema = z.object({
  userId: z.number().int().positive(),
  loginId: z.string(),
  name: z.string(),
  userType: userTypeSchema,
  role: z.string(),
});
export type CurrentUser = z.infer<typeof currentUserSchema>;
