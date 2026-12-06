// guard 테스트 공용 도구. node --test 로 바로 실행되므로 Node 내장 모듈과 typescript 만 쓴다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

/** src/ 절대 경로 (이 파일은 src/lib/guards/ 에 있다) */
export const SRC = fileURLToPath(new URL("../..", import.meta.url));

/** src 기준 상대 경로, 슬래시 통일 */
export const rel = (path: string): string => relative(SRC, path).replace(/\\/g, "/");

/** 소스 파일 목록. 테스트 파일과 Prisma 생성물은 뺀다. */
export function walk(dir: string = SRC, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (rel(path) === "generated") continue; // Prisma 생성 코드 — 우리가 쓰는 코드가 아니다
      walk(path, out);
    } else if (/\.tsx?$/.test(name) && !/\.test\.ts$/.test(name)) {
      out.push(path);
    }
  }
  return out;
}

export function parse(path: string): ts.SourceFile {
  return ts.createSourceFile(rel(path), readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

export function lineOf(sourceFile: ts.SourceFile, node: ts.Node): number {
  return sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
}

/** 노드 아래에 name(...) 호출이 있는가 */
export function callsFunction(node: ts.Node, name: string): boolean {
  let found = false;
  const visit = (child: ts.Node) => {
    if (found) return;
    if (ts.isCallExpression(child) && ts.isIdentifier(child.expression) && child.expression.text === name) {
      found = true;
      return;
    }
    child.forEachChild(visit);
  };
  visit(node);
  return found;
}

/** 파일 안의 `const NAME = [ "...", ... ]` 문자열 배열 값을 읽는다. */
export function readStringArray(sourceFile: ts.SourceFile, name: string): string[] {
  let values: string[] | null = null;
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name && node.initializer) {
      let init: ts.Expression = node.initializer;
      while (ts.isAsExpression(init) || ts.isSatisfiesExpression(init)) init = init.expression;
      if (ts.isArrayLiteralExpression(init)) {
        values = init.elements.filter(ts.isStringLiteral).map((element) => element.text);
      }
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  if (!values) throw new Error(`${sourceFile.fileName} 에서 ${name} 배열을 찾지 못했다.`);
  return values;
}

/** src/app/api/a/[id]/route.ts → /api/a/[id] */
export function routePathOf(path: string): string {
  return (
    "/" +
    rel(path)
      .replace(/^app\//, "")
      .replace(/\/route\.tsx?$/, "")
      .split("/")
      .filter((segment) => !/^\(.*\)$/.test(segment)) // 라우트 그룹 (auth) 등은 URL 에 없다
      .join("/")
  );
}

export interface ExportedHandler {
  name: string;
  node: ts.Node;
}

/** export function GET / export const GET = ... 형태의 export 함수 */
export function exportedFunctions(sourceFile: ts.SourceFile): ExportedHandler[] {
  const handlers: ExportedHandler[] = [];
  for (const statement of sourceFile.statements) {
    const exported = ts.canHaveModifiers(statement)
      ? ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
      : false;
    if (!exported) continue;
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      handlers.push({ name: statement.name.text, node: statement });
    } else if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        const init = declaration.initializer;
        if (ts.isIdentifier(declaration.name) && init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
          handlers.push({ name: declaration.name.text, node: init });
        }
      }
    }
  }
  return handlers;
}
