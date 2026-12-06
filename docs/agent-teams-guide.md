# 에이전트 팀 가이드

## 프로젝트 에이전트 (`.claude/agents/`)

| 에이전트 | tools | model | 하는 일 |
|----------|-------|-------|---------|
| `okf-auditor` | Read, Glob, Grep | sonnet | okf concept 서술과 실제 코드를 대조해 어긋남을 파일:줄로 보고. 고치지 않는다 |
| `rbac-reviewer` | Read, Glob, Grep | sonnet | 변경된 route.ts · page.tsx 가 권한 가드를 호출하는지, 메뉴 코드가 menu-codes.ts 에 있는지, PUBLIC_PATHS 에 이유 주석이 있는지 점검 |

두 에이전트 모두 읽기 전용이다. 고치는 일은 메인 세션이 한다.

## 역할 나누기

- 구현: 메인 세션 (또는 기능 단위 워크트리 — AGENTS.md 「워크트리」)
- 검증: 서브 에이전트로 `pnpm lint` → `pnpm typecheck` → `pnpm test` → `pnpm build`, 오류 0
- 리뷰: `superpowers:requesting-code-review` + `rbac-reviewer`
- 문서: 끝난 뒤 `okf-auditor` 로 okf 가 코드와 맞는지 확인

## 규칙

- 같은 파일을 두 에이전트가 동시에 고치지 않는다. 병렬 작업은 워크트리로 나눈다.
- 서브 에이전트에게는 목표 · 읽을 파일 · 하지 말 것을 적어 준다. 결과 보고는 파일:줄 근거를 붙인다.
- 커밋은 사람이 요청했을 때만 한다.
