# Next.js 풀스택

Next.js 16 App Router 하나가 화면과 API를 모두 맡고, MariaDB + Prisma로 데이터를, JWT 쿠키 + 역할×메뉴 매트릭스로 권한을 처리한다. 기준은 QPartners Neo(참조 R1)이며, 코드 예시 원문은 R1에 있다.

## 1. 기술 스택

2026-12-06 기준 package.json 값이다.

| 구분 | 패키지 | 버전 | 비고 |
| --- | --- | --- | --- |
| 프레임워크 | next | 16.2.0 (고정) | App Router, output: standalone, Turbopack |
| UI 런타임 | react, react-dom | 19.2.3 (고정) | reactCompiler: true + babel-plugin-react-compiler 1.0.0 |
| 언어 | typescript | ^5 | strict, any 금지 |
| 패키지 매니저 | pnpm | 10.18.0 | packageManager 필드, corepack |
| 런타임 | Node.js | 24.22.1 (alpine) | Dockerfile 기준 |
| DB · ORM | MariaDB 11, prisma · @prisma/adapter-mariadb | ^7.4.2 | 출력 src/generated/prisma |
| 검증 | zod | ^4.3.6 | src/lib/schemas/ |
| 서버 상태 | @tanstack/react-query | ^5.90.21 | staleTime 60초, retry false |
| 클라 상태 | zustand | ^5.0.11 | src/lib/\*-store.ts |
| HTTP | axios | ^1.13.6 | baseURL /api, timeout 15초 |
| 인증 | jose | ^6.2.2 | JWT를 httpOnly 쿠키로 |
| 스타일 | tailwindcss v4, sass | ^4 / ^1.98.0 | CSS 기반 설정 + SCSS 레이어 |
| API 문서 | @scalar/nextjs-api-reference | ^0.10.4 | /api-docs, 스펙은 src/lib/openapi.ts |
| 선택 | ag-grid, @tiptap/\*, nodemailer, @mantine/core | — | 필요할 때만 |

## 2. 디렉토리 구조

AI 설정 파일은 공통 탭 트리를 따른다. 모든 소스는 `src/` 아래, import는 `@/*` 별칭만 쓴다.

```text
src/
├── middleware.ts            # API 인증 경계 (JWT → X-User-* 헤더)
├── app/
│   ├── layout.tsx           # QueryProvider, Gnb, Footer, 전역 팝업
│   ├── globals.css          # Tailwind v4 @theme inline
│   ├── (auth)/              # 로그인·가입
│   ├── admin/               # layout.tsx 에서 1차 가드, <menu>/page.tsx
│   ├── api/<domain>/        # route.ts, [id]/route.ts, _constants.ts
│   └── api-docs/            # Scalar UI (운영 비노출)
├── components/              # common/, layout/, <domain>/
├── hooks/                   # use-*.ts
├── lib/
│   ├── prisma.ts            # 지연 싱글톤
│   ├── axios.ts             # 공용 인스턴스 + 401 인터셉터
│   ├── jwt.ts, session.ts, auth.ts, auth-role.ts, rbac-guard.ts
│   ├── config.ts, errors.ts, api-error.ts, menu-codes.ts, openapi.ts
│   ├── *-store.ts, schemas/
│   └── guards/              # *-guard.test.ts
├── style/  types/
└── generated/prisma/        # gitignore
prisma/schema.prisma, prisma.config.ts, scripts/ (시드)
Dockerfile, docker-compose*.yml, Jenkinsfile*
```

## 3. 레이어별 구현 패턴

- **미들웨어**: 들어온 `X-User-*` 헤더를 가장 먼저 삭제 → PUBLIC\_PATHS / PUBLIC\_GET\_PATTERNS / TWO\_FACTOR\_PATHS 분류 → JWT 검증(실패 401, 2FA 미완료 403, ConfigError 500) → 역할 결정 후 헤더 주입. matcher는 `/api/:path*`. 페이지 보호는 서버 컴포넌트 가드가 맡는다.
- **권한**: Role – RoleMenuPermission(roleCode × menuCode, canRead/Create/Update/Delete) – Menu 세 테이블. 행이 없거나 비활성이면 전부 false(fail-closed). API는 `requireMenuPermission`, page.tsx는 `requirePageMenuPermission`.
- **Route Handler**: 최상위 try-catch, 바디는 unknown으로 받아 Zod safeParse, 응답은 `{ data }` / `{ error, issues? }`. 로그는 한국어 `[METHOD /api/path]`, PII 로깅 금지, 미구현은 501, 라우트를 바꾸면 openapi.ts도 고친다.
- **Prisma**: 모델 PascalCase 단수, 테이블·컬럼 `@@map` snake\_case, 감사 컬럼 createdBy/updatedBy. 클라이언트는 첫 접근 때 만드는 Proxy(빌드 시 DB env 없이 통과), 개발 모드는 globalThis 캐시. DATABASE\_URL(DDL)과 DB\_\*(DML) 계정 분리.
- **Zod**: 외부 응답·DB enum도 safeParse(불일치는 502), transform 안 throw 금지, 공유 enum은 schemas/common.ts.
- **클라이언트**: HTTP는 `lib/axios.ts`의 api 인스턴스만, 키는 `["domain", id]`, UI 상태는 Zustand. 읽기 전용 데이터는 Server Component에서 Prisma 직접. React Compiler 때문에 useEffect 안 setState 금지.
- **새 기능 추가 순서**: schema.prisma → migrate → Zod 스키마 → Route Handler → openapi.ts → page.tsx → menu-codes.ts·매트릭스 시드.

## 4. 인프라 · 환경변수

- standalone 빌드를 Docker 4단계 이미지(base → deps → builder → runner, nextjs 유저)로 만든다.
- docker-compose: app 서비스 하나, `IMAGE_TAG`로 롤백, `env_file: .env.${APP_ENV}`. 로컬 DB가 필요하면 MariaDB 11 서비스 + healthcheck.
- Jenkins: Checkout → Prepare Env(Credentials → .env) → **pnpm test(guard)** → Docker Build → Stop → Deploy → Health Check(`/api/health`).
- next.config.ts: reactCompiler, standalone, serverExternalPackages(mariadb, @prisma/\*, isomorphic-dompurify, nodemailer), allowedDevOrigins.

| 변수 | 용도 | 필수 |
| --- | --- | --- |
| DATABASE\_URL | Prisma CLI — DDL 계정 | 예 |
| DB\_HOST, DB\_PORT, DB\_USER, DB\_PASSWORD, DB\_NAME | 런타임 — DML 계정 | 예 |
| JWT\_SECRET | JWT 서명, 없으면 ConfigError → 500 | 예 |
| OTP\_SECRET | 2FA HMAC | 2FA 사용 시 |
| SMTP\_\* | 메일 | 메일 사용 시 |
| UPLOAD\_DIR, SITE\_URL, BATCH\_API\_TOKEN, ALLOWED\_DEV\_ORIGINS | 업로드·링크·배치·dev | 선택 |

모든 env 읽기는 `src/lib/config.ts` 한 곳에서, `.env.example`만 커밋한다.

## 5. AGENTS.md 스택 절

공통 탭 「진입점」 골격의 빈칸에 넣는다.

```markdown
# Next.js: ALWAYS read docs before coding
Before any Next.js work, find and read the relevant doc in `node_modules/next/dist/docs/`.

## 인증 · 권한
권한은 RoleMenuPermission 매트릭스 하나로만 판정한다. 화면 코드는 401 을 다루지 않는다.
- 모든 Route Handler 는 PUBLIC_PATHS 가 아니면 requireMenuPermission 을 호출한다.
- app/admin 아래 page.tsx 는 requirePageMenuPermission 을 호출한다.
- 401 처리는 src/lib/axios.ts 인터셉터 한 곳만 한다.
- pnpm test 의 src/lib/guards/*-guard.test.ts (G1~G6) 가 확인한다.

## 디자인
@DESIGN.md — 화면은 src/components/common/ 먼저, 색은 globals.css 토큰에서.

## Commands
pnpm dev / build / lint / test, pnpm prisma generate / migrate dev, docker compose up -d

## Architecture / Key Conventions
(1·3절을 한 줄씩 — ESLint flat, Tailwind v4 CSS 설정, strict TS, 커밋 전 pnpm lint)
```

## 6. .claude/rules

| 파일 | paths | 내용 |
| --- | --- | --- |
| `api.md` | `src/app/api/**/*.ts`, `src/lib/schemas/**`, `src/lib/{jwt,auth,config,openapi}.ts` | API·보안·Zod·에러·로그 규칙 + PR 리뷰 누적 항목(PII 로깅, escapeHtml, timingSafeEqual, fail-closed, +09:00 등) |
| `coding-conventions.md` | `src/**/*.{ts,tsx,css}`, `prisma/**` | 컨벤션 요약 + docs/coding-conventions.md 참조 |
| `react-components.md` | `src/app/**/*.tsx`, `src/components/**/*.tsx` | React Compiler 린트 규칙 |
| `okf.md` | `okf/**` | 공통 탭 원문 |

## 7. 외부 스킬

| 스킬 | 출처 | 적용 |
| --- | --- | --- |
| `next-best-practices` | vercel-labs/openreview (whale-erp 설치본) | 필수 |
| `vercel-react-best-practices` | vercel-labs/agent-skills | 필수 |
| `web-design-guidelines` | vercel-labs/agent-skills | 필수 |
| `agent-browser` | vercel-labs/agent-browser | 필수 |
| `design-taste-frontend` | Leonxlnx/taste-skill | 선택 — 사용자 화면 품질이 중요할 때 |

스택 리뷰어 에이전트는 `rbac-reviewer`(Read, Glob, Grep / sonnet)다. 변경된 route.ts·page.tsx가 가드를 호출하는지, 메뉴 코드가 menu-codes.ts에 있는지, PUBLIC\_PATHS에 이유 주석이 있는지 점검만 한다.

## 8. okf 초기 concept

| 파일 | type | sources (감시 대상) | 본문 절 |
| --- | --- | --- | --- |
| `okf/app.md` | Application | `../package.json`, `../next.config.ts`, `../prisma/schema.prisma` | Stack, Layout, 공통 길목, 환경변수 |
| `okf/auth-rbac.md` | Application | `../src/middleware.ts`, `../src/lib/auth.ts`, `../src/lib/rbac-guard.ts`, `../src/lib/auth-role.ts` | PUBLIC\_PATHS와 공개 이유, 역할·메뉴 코드, 매트릭스 시드 |
| `okf/conventions/naming.md` | Convention | 없음 ("근거:" 줄) | Prisma PascalCase ↔ 테이블 snake\_case ↔ API ↔ FRONT 대응표 |
| `okf/screens/<화면>.md` | Screen | 해당 page.tsx · route.ts | 데이터 출처, 빠진 것, 다음 작업 |

## 9. guard 테스트

도구는 `node:test` + 설치된 `typescript` 컴파일러 API다(Node 24는 .ts를 바로 실행). 골격은 참조 R2 10절의 `<규칙>-guard.test.ts`.

| ID | 확인하는 것 | 허용 목록 |
| --- | --- | --- |
| G1 | `src/app/api/**/route.ts`의 모든 export 함수가 `requireMenuPermission` 호출 | PUBLIC\_PATHS의 경로 |
| G2 | `src/app/admin/**/page.tsx`가 `requirePageMenuPermission` 호출 | 없음 |
| G3 | 화면 코드에 401 분기 없음 | `src/lib/axios.ts` |
| G4 | `new PrismaClient` · `PrismaMariaDb`가 `src/lib/prisma.ts` 밖에 없음 | `scripts/` |
| G5 | middleware에서 `X-User-*` 삭제가 첫 분기보다 앞섬 | 없음 |
| G6 | `src/`에 `../` import와 `any` 타입 없음 | 없음 |

`package.json`: `"test": "node --test src/lib/guards/*.test.ts"`

## 10. 구축 절차

완료 기준: 로그인 → 권한 있는 메뉴 CRUD → 권한 없는 메뉴 403, guard 테스트 통과, Stop 훅 동작.

| 단계 | 내용 |
| --- | --- |
| 1 | 스캐폴드: `pnpm create next-app@16.2.0 <name> --ts --eslint --tailwind --app --src-dir --import-alias "@/*"`, 버전 고정 |
| 2 | 의존성 설치 (1절 표) |
| 3 | 설정 파일: next.config, tsconfig, eslint, postcss, `.gitattributes` |
| 4 | Prisma + RBAC 모델(Role, Menu, RoleMenuPermission) + migrate + 시드 |
| 5 | lib 기반: prisma, errors, config, axios, api-error, query-provider, schemas/common, menu-codes |
| 6 | 인증: jwt, auth-role, session, auth, rbac-guard |
| 7 | 미들웨어 |
| 8 | API: auth/login·logout·me, health, openapi, 샘플 CRUD + api-docs |
| 9 | UI 골격: layout, globals.css + style.scss, components/common, (auth)/login, admin 가드 + 샘플, DESIGN.md |
| 10 | guard 테스트 G1\~G6 + test 스크립트 |
| 11 | 인프라: Dockerfile, compose, Jenkinsfile, .env.example, .gitignore |
| 12 | AI 설정: 공통 탭 전부 + 5·6·7절 + pr-agent |
| 13 | okf 채우기: 8절 concept을 1\~11단계에서 만든 사실로 |
| 14 | 검증: lint · tsc · test · build → RBAC 시나리오 → middleware.ts를 잠시 고쳐 Stop 훅이 막는지 확인 후 되돌리기 → graphify 최초 생성 → README |

## 11. 에이전트용 프롬프트

```text
docs/architecture/common.md(공통 AI 설정)와 docs/architecture/nextjs.md(이 탭)를 끝까지 읽고
같은 구조로 이 저장소에 프로젝트 골격을 만들어라.

[프로젝트 정보]
- 프로젝트명 / 서비스 설명 / 유저 대면 언어: <...>
- 사용자 유형(userTp) / 역할 코드(authRole) / 초기 메뉴 코드: <...>
- 개발 포트 / 배포 경로: <...>
- 선택 모듈: <Tiptap | ag-grid | nodemailer | DESIGN.md | okf-from-mockup | 없음>

[작업 규칙]
1. 시작 전 node_modules/next/dist/docs/ 를 읽고, 문서와 다르면 공식 문서를 따른 뒤 보고하라.
2. nextjs.md 10절 14단계를 순서대로 진행하고 단계마다 짧게 보고하라.
3. 도메인 기능은 만들지 마라. RBAC·인증·샘플 CRUD 하나까지만.
4. 버전은 1절 표를 따르고, 다른 버전이 필요하면 먼저 물어라.
5. 3절 패턴과 코딩 컨벤션을 지켜라: any 금지, import type, kebab-case, @/ 별칭, 최상위 try-catch, Zod safeParse, fail-closed.
6. 훅 스크립트·okf-ingest 스킬·guard 골격은 참조 문서(Whale AI 셋업 키트)의 원문을 쓴다. okf-stale.sh 는 개선판.
7. okf 는 13단계에서, 만든 코드에서 확인한 사실만 채운다. 추측은 빈칸으로 둔다.
8. 마지막에 서브 에이전트로 lint · tsc · test · build 를 돌려 오류 0을 만들고 Stop 훅 동작을 확인하라.
9. 커밋하지 말고 변경 파일과 남은 수동 작업(.env, Jenkins Credentials, GitHub 시크릿, jq, 스킬 설치)을 보고하라.
```
