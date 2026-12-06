import { ApiReference } from "@scalar/nextjs-api-reference";

import { isProduction } from "@/lib/config";

// GET /api-docs — Scalar API 문서 UI. 운영에서는 노출하지 않는다.
const reference = ApiReference({ url: "/api/openapi", pageTitle: "well-known API" });

export function GET() {
  if (isProduction()) return new Response("Not Found", { status: 404 });
  return reference();
}
