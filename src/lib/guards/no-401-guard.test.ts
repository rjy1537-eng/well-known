// node --test — AGENTS.md 「인증 · 권한」 G3
// 화면 코드(app 의 화면 파일, components, hooks)는 401 을 다루지 않는다. 처리는 src/lib/axios.ts 한 곳.
import assert from "node:assert/strict";
import { test } from "node:test";

import ts from "typescript";

import { lineOf, parse, rel, walk } from "./guard-utils.ts";

/** 401 을 다뤄도 되는 곳 — 줄마다 이유 */
const ALLOW = new Set([
  "lib/axios.ts", // 401 공통 길목 자체
]);

const isScreenCode = (file: string): boolean =>
  (file.startsWith("app/") && !file.startsWith("app/api/") && !file.startsWith("app/api-docs/")) ||
  file.startsWith("components/") ||
  file.startsWith("hooks/");

test("G3 화면 코드에 401 분기가 없다", () => {
  const bad: string[] = [];
  for (const path of walk()) {
    const file = rel(path);
    if (ALLOW.has(file) || !isScreenCode(file)) continue;
    const sourceFile = parse(path);
    const visit = (node: ts.Node) => {
      if ((ts.isNumericLiteral(node) && node.text === "401") || (ts.isStringLiteral(node) && node.text === "401")) {
        bad.push(`${file}:${lineOf(sourceFile, node)}`);
      }
      node.forEachChild(visit);
    };
    visit(sourceFile);
  }
  assert.deepEqual(bad, [], "AGENTS.md 「인증 · 권한」 위반: 401 처리는 src/lib/axios.ts 에서만");
});
