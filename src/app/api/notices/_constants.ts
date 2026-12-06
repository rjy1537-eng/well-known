import type { Notice } from "@/generated/prisma/client";
import { ADMIN_MENU } from "@/lib/menu-codes";
import type { NoticeDto } from "@/lib/schemas/notice";

export const NOTICE_MENU = ADMIN_MENU.NOTICE;

export function toNoticeDto(notice: Notice): NoticeDto {
  return {
    id: notice.id,
    title: notice.title,
    content: notice.content,
    isPinned: notice.isPinned,
    isPublished: notice.isPublished,
    createdAt: notice.createdAt.toISOString(),
    updatedAt: notice.updatedAt.toISOString(),
  };
}
