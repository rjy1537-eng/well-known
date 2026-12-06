// node --test — AGENTS.md 「Key Conventions」 G6
// src/ 에 ../ import 와 any 타입이 없다. 허용 목록 없음.
import assert from "node:assert/strict";
import { test } from "node:test";

import ts from "typescript";

import { lineOf, parse, rel, walk } from "./guard-utils.ts";

test("G6 src 에 ../ import 와 any 타입이 없다", () => {
  const bad: string[] = [];
  for (const path of walk()) {
    const file = rel(path);
    const sourceFile = parse(path);
    const visit = (node: ts.Node) => {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        node.moduleSpecifier.text.startsWith("../")
      ) {
        bad.push(`${file}:${lineOf(sourceFile, node)} import "${node.moduleSpecifier.text}"`);
      }
      if (node.kind === ts.SyntaxKind.AnyKeyword) bad.push(`${file}:${lineOf(sourceFile, node)} any`);
      node.forEachChild(visit);
    };
    visit(sourceFile);
  }
  assert.deepEqual(bad, [], "@/ 별칭을 쓰고, any 대신 unknown + 타입 가드를 쓴다");
});
