import { jsonError } from "@/lib/api-error";
import { isProduction } from "@/lib/config";
import { openApiDocument } from "@/lib/openapi";

// GET /api/openapi — OpenAPI 스펙 (PUBLIC_PATHS). 운영에서는 노출하지 않는다.
export async function GET() {
  if (isProduction()) return jsonError(404, "Not Found");
  return Response.json(openApiDocument);
}
