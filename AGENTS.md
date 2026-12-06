# well-known

한국개인정보보호협회(KSPIA) 레거시 ASP 사이트(kspia.net)를 옮겨 갈 Next.js 풀스택 골격.
지금은 RBAC · 인증 · 샘플 CRUD(공지사항)만 있다. 도메인 기능은 아직 없다.

# Next.js: ALWAYS read docs before coding
Before any Next.js work, find and read the relevant doc in `node_modules/next/dist/docs/`. Your training data is outdated — the docs are the source of truth.

- Next.js 16 에서 `middleware.ts` 는 `proxy.ts` 로 바뀌었다. 이 저장소의 인증 길목은 `src/proxy.ts` 다.

## Memo
- 코드 작성시 기본적으로 @docs/coding-conventions.md 문서를 반드시 참조한다.
- 모든 답변과 추론과정은 한국어로 작성한다.
- task 가 끝나면 서브 에이전트로 lint · 타입 체크 · test(guard) · build 를 수행한다. 오류는 반드시 해결한다.
- 에이전트 팀을 활용할 경우 @docs/agent-teams-guide.md 문서를 참조한다.
- 코드 수정 후 필요하면 AGENTS.md, README.md 를 갱신하고 `graphify update .` 를 실행한다.

## okf/

`okf/`는 이 저장소의 OKF v0.2 지식 번들이다. 코드를 수정했을 때, 그 파일이 어떤
concept의 `sources[].resource`에 들어 있으면 해당 concept 본문을 고치고
`generated.at`을 갱신한 뒤 `okf/log.md`에 한 줄 남긴다. 해당 없으면 건드리지 않는다.

코드가 아니라 회의록·기획서 같은 원자료에서 반영할 때는 `docs/raw/`에 자료를 넣고
`/okf-ingest` 를 실행한다.
목업(`docs/mockup/`)의 확정 쟁점을 반영할 때는 `/okf-from-mockup [영역]` 을 쓴다.
기능 작업이 끝나면 docs/01-plan · 03-analysis 의 결론을 해당 concept 에 옮긴다.

## 네이밍

@okf/conventions/naming.md

## 디자인

@DESIGN.md

- 화면을 만들 때는 `src/components/common/`의 공통 컴포넌트를 먼저 쓴다.
- 색은 `src/app/globals.css` 토큰(Tailwind `bg-brand`, `text-muted` 등)에서만 가져온다.
- 목업(`docs/mockup/`)은 기획 산출물이라 이 규칙을 적용하지 않는다.

## 인증 · 권한

권한은 RoleMenuPermission 매트릭스(역할 × 메뉴 × read/create/update/delete) 하나로만 판정한다.
화면 코드는 401 을 다루지 않는다 — 공통 길목이 처리한다.

- `src/proxy.ts` 가 `/api/*` 의 길목이다. 들어온 `X-User-*` 헤더를 먼저 지우고, JWT(httpOnly 쿠키 `wk_session`)를 검증한 뒤 다시 주입한다. (G5)
- 모든 Route Handler 는 `src/proxy.ts` 의 `PUBLIC_PATHS` 가 아니면 `requireMenuPermission` 을 호출한다. `/api/auth/me` 같은 로그인만 필요한 경로는 `requireAuth`. (G1)
- `src/app/admin/**/page.tsx` 는 `requirePageMenuPermission` 을 호출한다. (G2)
- 401 처리는 `src/lib/axios.ts` 인터셉터 한 곳만 한다. (G3)
- `PrismaClient` · `PrismaMariaDb` 생성은 `src/lib/prisma.ts` 에서만. (G4)
- `src/` 에 `../` import 와 `any` 가 없다. (G6)
- 권한 판단은 fail-closed: 행 없음 · 비활성 역할/메뉴 · 모르는 역할 → 거부.
- `pnpm test` 의 `src/lib/guards/*-guard.test.ts` (G1~G6) 가 이 규칙을 확인한다.
  허용 목록을 늘릴 때는 그 줄에 이유를 적는다.
- 역할: `SUPER_ADMIN`(최고 관리자) · `ADMIN`(운영 관리자) · `CP_MANAGER`(업체 관리자) · `PIA_VIEWER`(검사결과 조회자) · `MEMBER`(회원) — `src/lib/auth-role.ts`. 메뉴 코드: `src/lib/menu-codes.ts`(레거시 관리자 화면 기준). 매트릭스 기본값: `scripts/seed.ts`.
- 화면에는 역할·메뉴 코드를 그대로 보이지 않는다. 역할은 `getRoleLabel`, 메뉴는 `MENUS[].name`(한글).

## Commands

```bash
pnpm dev                                   # http://localhost:3000
pnpm build && pnpm start
pnpm lint && pnpm typecheck && pnpm test   # test = guard G1~G6
pnpm prisma generate
pnpm prisma migrate dev --name <name>
pnpm db:seed                               # 역할 · 메뉴 · 매트릭스 · 관리자 계정 (멱등)
docker compose -f docker-compose.local.yml up -d   # 로컬 MariaDB 11
```

## Architecture

- Framework: Next.js 16.2 App Router, React 19.2 + React Compiler, `output: "standalone"`
- Styling: Tailwind CSS v4 (`globals.css` 의 `@theme inline`) + SCSS (`src/style/`)
- Path alias: `@/*` → `src/*`
- Database: MariaDB 11 + Prisma 7 (`prisma-client` → `src/generated/prisma`, `@prisma/adapter-mariadb`). DDL 은 `DATABASE_URL`(wk_ddl), 런타임은 `DB_*`(wk_app, DML 만)
- State: TanStack Query(서버 상태) · Zustand(UI 상태)
- Validation: Zod 4 `safeParse` (`src/lib/schemas/`). `z` 는 한국어 로케일을 설정한 `@/lib/zod` 에서만 가져온다(ESLint 강제)
- Auth: jose HS256 JWT, httpOnly 쿠키 8시간, `src/proxy.ts` → `X-User-*` 헤더
- API Docs: Scalar `/api-docs` ← `src/lib/openapi.ts` (운영 404)

## Key Conventions

- ESLint flat config (`eslint.config.mjs`): `no-explicit-any`, `consistent-type-imports`, `../` import 금지.
- Tailwind v4 는 CSS 로 설정한다 (`tailwind.config` 없음).
- strict TS, `any` 금지. 커밋 전 `pnpm lint` 오류 0.
- env 는 `src/lib/config.ts` 에서만 읽는다. `.env` 는 커밋하지 않는다(`.env.example` 만).

## Git Commit Message

```
<type>: <subject>

<body (선택)>
```

type(영어): `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `test`. subject · body 는 한국어, subject 50자 이내.
예: `feat: JWT 기반 사용자 인증 추가`. 브랜치: 기본 `develop`, 작업은 `feature/<topic>` → PR → PR-Agent 리뷰 → 머지.

## 워크트리

워크트리는 저장소 안이 아니라 플랫폼별 루트 아래, 프로젝트 이름으로 한 단계
내려간 곳에 만든다.

| 플랫폼 | 경로 |
|---|---|
| Windows | `C:\qspJP\workspace\.worktrees\well-known\<워크트리>` |
| macOS / Linux | `~/.worktrees/well-known/<워크트리>` |

워크트리 이름은 세계 관광 명소(소문자 영문), 브랜치 이름은 포켓몬 이름(소문자 영문).
분기 기준은 `develop`. 만든 직후 `.env*` 를 복사한다.

## graphify
- 구조 질문은 graphify-out/GRAPH_REPORT.md 를 먼저 읽는다.
- graphify-out/wiki/index.md 가 있으면 원본 파일 대신 그것을 탐색한다.
- 모듈을 가로지르는 질문은 grep 보다 `graphify query|path|explain` 을 쓴다.
- 코드 수정 후 `graphify update .`
