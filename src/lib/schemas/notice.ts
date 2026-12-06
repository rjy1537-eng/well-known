import { z } from "@/lib/zod";

const noticeFields = {
  title: z.string().trim().min(1, "제목을 입력하세요.").max(200),
  content: z.string().trim().min(1, "내용을 입력하세요.").max(20_000),
  isPinned: z.boolean(),
  isPublished: z.boolean(),
};

export const createNoticeSchema = z.object({
  ...noticeFields,
  isPinned: noticeFields.isPinned.default(false),
  isPublished: noticeFields.isPublished.default(true),
});
export type CreateNoticeInput = z.input<typeof createNoticeSchema>;

// 기본값 없는 필드에서 partial 을 만든다. createNoticeSchema.partial() 은 Zod 4 에서 .default() 가 남아
// PATCH { title } 만 보내도 isPinned=false · isPublished=true 로 덮어썼다 (2026-12-06 RBAC 시나리오에서 발견).
export const updateNoticeSchema = z
  .object(noticeFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "변경할 항목이 없습니다.",
  });
export type UpdateNoticeInput = z.infer<typeof updateNoticeSchema>;

/** 화면에 내려 주는 공지 형태 (날짜는 ISO 문자열) */
export interface NoticeDto {
  id: number;
  title: string;
  content: string;
  isPinned: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}
