// 공유 enum·공통 스키마의 단일 정의.
import { z } from "@/lib/zod";

import { USER_TYPE } from "@/lib/auth-role";
import { MENU_CODES } from "@/lib/menu-codes";

export const userTypeSchema = z.enum([USER_TYPE.MEMBER, USER_TYPE.ADMIN]);

export const menuCodeSchema = z.enum(MENU_CODES);

export const MENU_ACTIONS = ["read", "create", "update", "delete"] as const;
export const menuActionSchema = z.enum(MENU_ACTIONS);
export type MenuAction = z.infer<typeof menuActionSchema>;

/** 경로 파라미터 [id] — 양의 정수 문자열 */
export const idParamSchema = z.coerce.number().int().positive();

/** 목록 조회 쿼리 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type Pagination = z.infer<typeof paginationSchema>;
