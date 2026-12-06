// node --test — AGENTS.md 「인증 · 권한」 G5
// proxy 는 클라이언트가 보낸 X-User-* 헤더를 어떤 분기보다 먼저 지운다 (헤더 위조 방지).
// (원 설계의 middleware.ts 는 Next 16 에서 proxy.ts 로 이름이 바뀌었다.)
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";

import ts from "typescript";

import { callsFunction, parse, SRC } from "./guard-utils.ts";

test("G5 proxy 의 첫 문장이 X-User-* 헤더를 지운다", () => {
  const sourceFile = parse(join(SRC, "proxy.ts"));
  const fn = sourceFile.statements.find(
    (statement): statement is ts.FunctionDeclaration => ts.isFunctionDeclaration(statement) && statement.name?.text === "proxy",
  );
  assert.ok(fn?.body, "src/proxy.ts 에 function proxy 가 없다");

  const first = fn.body.statements[0];
  assert.ok(first && callsFunction(first, "stripUserHeaders"), "proxy 의 첫 문장은 stripUserHeaders(...) 여야 한다");

  const strip = sourceFile.statements.find(
    (statement): statement is ts.FunctionDeclaration =>
      ts.isFunctionDeclaration(statement) && statement.name?.text === "stripUserHeaders",
  );
  assert.ok(strip?.body && /\.delete\(/.test(strip.body.getText(sourceFile)), "stripUserHeaders 가 헤더를 delete 하지 않는다");
  assert.match(strip.body.getText(sourceFile), /USER_HEADER_NAMES/, "stripUserHeaders 는 USER_HEADER_NAMES 전체를 지워야 한다");
});
