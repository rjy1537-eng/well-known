// node --test — AGENTS.md 「인증 · 권한」 G1
// src/app/api/**/route.ts 의 모든 export 함수는 requireMenuPermission 을 호출한다.
// 예외는 proxy.ts 의 PUBLIC_PATHS(이유 주석은 거기에)와 아래 AUTH_ONLY 뿐이다.
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";

import { callsFunction, exportedFunctions, parse, readStringArray, rel, routePathOf, SRC, walk } from "./guard-utils.ts";

/** 로그인만 필요하고 메뉴와 무관한 경로 — requireAuth 를 호출해야 한다. 줄마다 이유. */
const AUTH_ONLY = new Set([
  "/api/auth/me", // 현재 사용자 조회 — 모든 로그인 사용자에게 필요
  "/api/auth/2fa/verify", // 2단계 인증 — 메뉴 권한보다 앞선 단계
]);

test("G1 비공개 Route Handler 는 requireMenuPermission 을 호출한다", () => {
  const publicPaths = new Set(readStringArray(parse(join(SRC, "proxy.ts")), "PUBLIC_PATHS"));
  const bad: string[] = [];

  for (const path of walk(join(SRC, "app", "api"))) {
    if (!/route\.tsx?$/.test(path)) continue;
    const route = routePathOf(path);
    if (publicPaths.has(route)) continue;
    const required = AUTH_ONLY.has(route) ? "requireAuth" : "requireMenuPermission";
    for (const handler of exportedFunctions(parse(path))) {
      if (!/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/.test(handler.name)) continue;
      if (!callsFunction(handler.node, required)) bad.push(`${rel(path)} ${handler.name} → ${required} 없음`);
    }
  }

  assert.deepEqual(bad, [], "AGENTS.md 「인증 · 권한」 위반: 가드를 호출하지 않는 Route Handler");
});

test("G1 PUBLIC_PATHS 의 경로는 실제 route 가 있다", () => {
  const routes = new Set(
    walk(join(SRC, "app", "api"))
      .filter((path) => /route\.tsx?$/.test(path))
      .map(routePathOf),
  );
  const stale = readStringArray(parse(join(SRC, "proxy.ts")), "PUBLIC_PATHS").filter((path) => !routes.has(path));
  assert.deepEqual(stale, [], "PUBLIC_PATHS 에 없는 route 가 남아 있다 — 지우거나 route 를 만든다");
});
