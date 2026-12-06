import { jsonData, jsonError } from "@/lib/api-error";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET /api/health — 배포 헬스체크 (PUBLIC_PATHS). DB 까지 닿아야 200.
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return jsonData({ status: "ok", time: new Date().toISOString() });
  } catch (error) {
    console.error("[GET /api/health] DB 연결 실패:", error instanceof Error ? error.message : error);
    return jsonError(503, "데이터베이스에 연결할 수 없습니다.");
  }
}
