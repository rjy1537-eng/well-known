// node --test — AGENTS.md 「Key Conventions」 G4
// new PrismaClient · PrismaMariaDb 는 src/lib/prisma.ts 에만 있다. (scripts/ 는 src 밖이라 검사 대상이 아니다 — 시드는 자체 클라이언트를 쓴다)
import assert from "node:assert/strict";
import { test } from "node:test";

import ts from "typescript";

import { lineOf, parse, rel, walk } from "./guard-utils.ts";

/** 클라이언트를 만들어도 되는 곳 — 줄마다 이유 */
const ALLOW = new Set([
  "lib/prisma.ts", // 지연 싱글톤 자체
]);

test("G4 Prisma 클라이언트는 src/lib/prisma.ts 에서만 만든다", () => {
  const bad: string[] = [];
  for (const path of walk()) {
    const file = rel(path);
    if (ALLOW.has(file)) continue;
    const sourceFile = parse(path);
    const visit = (node: ts.Node) => {
      if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && /^(PrismaClient|PrismaMariaDb)$/.test(node.expression.text)) {
        bad.push(`${file}:${lineOf(sourceFile, node)} new ${node.expression.text}`);
      }
      node.forEachChild(visit);
    };
    visit(sourceFile);
  }
  assert.deepEqual(bad, [], "싱글톤 prisma 를 import 해서 쓴다");
});
