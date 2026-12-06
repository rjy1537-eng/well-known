// node --test — AGENTS.md 「인증 · 권한」 G2
// src/app/admin/**/page.tsx 는 requirePageMenuPermission 을 호출한다. 허용 목록 없음.
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";

import { callsFunction, parse, rel, SRC, walk } from "./guard-utils.ts";

test("G2 관리자 page.tsx 는 requirePageMenuPermission 을 호출한다", () => {
  const pages = walk(join(SRC, "app", "admin")).filter((path) => /page\.tsx$/.test(path));
  assert.ok(pages.length > 0, "관리자 page.tsx 를 하나도 찾지 못했다 — 경로가 바뀌었나?");
  const bad = pages.filter((path) => !callsFunction(parse(path), "requirePageMenuPermission")).map(rel);
  assert.deepEqual(bad, [], "AGENTS.md 「인증 · 권한」 위반: 페이지 가드 없음");
});
