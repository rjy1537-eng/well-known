import { NextResponse, type NextRequest } from "next/server";

import { NOTICE_MENU, toNoticeDto } from "@/app/api/notices/_constants";
import { jsonData, jsonError, readJsonBody, toErrorResponse, validationError } from "@/lib/api-error";
import { requireMenuPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginationSchema } from "@/lib/schemas/common";
import { createNoticeSchema } from "@/lib/schemas/notice";

// GET /api/notices — 공지 목록 (고정 우선, 최신순)
export async function GET(request: NextRequest) {
  try {
    const auth = await requireMenuPermission(request.headers, NOTICE_MENU, "read");
    if (auth instanceof NextResponse) return auth;

    const query = paginationSchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!query.success) return validationError(query.error);
    const { page, pageSize } = query.data;

    const [items, total] = await prisma.$transaction([
      prisma.notice.findMany({
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.notice.count(),
    ]);
    return jsonData({ items: items.map(toNoticeDto), total, page, pageSize });
  } catch (error) {
    return toErrorResponse("GET /api/notices", error);
  }
}

// POST /api/notices — 공지 등록
export async function POST(request: NextRequest) {
  const tag = "POST /api/notices";
  try {
    const auth = await requireMenuPermission(request.headers, NOTICE_MENU, "create");
    if (auth instanceof NextResponse) return auth;

    const read = await readJsonBody(request, tag);
    if (!read.ok) return jsonError(400, "요청 형식이 올바르지 않습니다.");
    const parsed = createNoticeSchema.safeParse(read.body);
    if (!parsed.success) return validationError(parsed.error);

    const notice = await prisma.notice.create({
      data: { ...parsed.data, createdBy: auth.user.userId, updatedBy: auth.user.userId },
    });
    return jsonData(toNoticeDto(notice), 201);
  } catch (error) {
    return toErrorResponse(tag, error);
  }
}
