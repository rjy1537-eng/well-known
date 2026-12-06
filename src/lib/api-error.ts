// Route Handler 응답 헬퍼. 성공은 { data }, 실패는 { error, issues? }.
import { NextResponse } from "next/server";
import type { ZodError } from "zod";

import { ConfigError, HttpError } from "@/lib/errors";

export function jsonData<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

export function jsonError(status: number, error: string, issues?: ZodError["issues"]): NextResponse {
  return NextResponse.json(issues ? { error, issues } : { error }, { status });
}

export const validationError = (zodError: ZodError): NextResponse =>
  jsonError(400, "입력값이 올바르지 않습니다.", zodError.issues);

/** 바디를 unknown 으로 읽는다. JSON 이 아니면 null. */
export async function readJsonBody(request: Request, tag: string): Promise<{ ok: true; body: unknown } | { ok: false }> {
  try {
    const body: unknown = await request.json();
    return { ok: true, body };
  } catch (error) {
    console.warn(`[${tag}] 요청 바디 JSON 파싱 실패:`, error instanceof Error ? error.message : error);
    return { ok: false };
  }
}

/** 최상위 catch 에서 쓴다. tag 는 "[METHOD /api/path]" 의 안쪽. PII 는 로그에 남기지 않는다. */
export function toErrorResponse(tag: string, error: unknown): NextResponse {
  if (error instanceof HttpError) return jsonError(error.status, error.message);
  if (error instanceof ConfigError) {
    console.error(`[${tag}] 설정 오류:`, error.message);
    return jsonError(500, "서버 설정 오류가 발생했습니다.");
  }
  console.error(`[${tag}] 처리 중 오류:`, error);
  return jsonError(500, "서버 오류가 발생했습니다.");
}
