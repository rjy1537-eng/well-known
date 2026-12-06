import { NextResponse, type NextRequest } from "next/server";

import { NOTICE_MENU, toNoticeDto } from "@/app/api/notices/_constants";
import { jsonData, jsonError, readJsonBody, toErrorResponse, validationError } from "@/lib/api-error";
import { requireMenuPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { idParamSchema } from "@/lib/schemas/common";
import { updateNoticeSchema } from "@/lib/schemas/notice";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const NOT_FOUND = "공지사항을 찾을 수 없습니다.";

// GET /api/notices/:id — 공지 상세
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireMenuPermission(request.headers, NOTICE_MENU, "read");
    if (auth instanceof NextResponse) return auth;

    const id = idParamSchema.safeParse((await params).id);
    if (!id.success) return validationError(id.error);

    const notice = await prisma.notice.findUnique({ where: { id: id.data } });
    if (!notice) return jsonError(404, NOT_FOUND);
    return jsonData(toNoticeDto(notice));
  } catch (error) {
    return toErrorResponse("GET /api/notices/:id", error);
  }
}

// PATCH /api/notices/:id — 공지 수정
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const tag = "PATCH /api/notices/:id";
  try {
    const auth = await requireMenuPermission(request.headers, NOTICE_MENU, "update");
    if (auth instanceof NextResponse) return auth;

    const id = idParamSchema.safeParse((await params).id);
    if (!id.success) return validationError(id.error);

    const read = await readJsonBody(request, tag);
    if (!read.ok) return jsonError(400, "요청 형식이 올바르지 않습니다.");
    const parsed = updateNoticeSchema.safeParse(read.body);
    if (!parsed.success) return validationError(parsed.error);

    const exists = await prisma.notice.findUnique({ where: { id: id.data }, select: { id: true } });
    if (!exists) return jsonError(404, NOT_FOUND);

    const notice = await prisma.notice.update({
      where: { id: id.data },
      data: { ...parsed.data, updatedBy: auth.user.userId },
    });
    return jsonData(toNoticeDto(notice));
  } catch (error) {
    return toErrorResponse(tag, error);
  }
}

// DELETE /api/notices/:id — 공지 삭제
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireMenuPermission(request.headers, NOTICE_MENU, "delete");
    if (auth instanceof NextResponse) return auth;

    const id = idParamSchema.safeParse((await params).id);
    if (!id.success) return validationError(id.error);

    const { count } = await prisma.notice.deleteMany({ where: { id: id.data } });
    if (count === 0) return jsonError(404, NOT_FOUND);
    return jsonData({ id: id.data, deleted: true });
  } catch (error) {
    return toErrorResponse("DELETE /api/notices/:id", error);
  }
}
