# well-known

한국개인정보보호협회(KSPIA) 레거시 ASP 사이트를 옮겨 갈 Next.js 16 풀스택 골격.
지금 들어 있는 것: 로그인(JWT 쿠키) · 역할 × 메뉴 권한 매트릭스(RBAC) · 공지사항 샘플 CRUD · API 문서 · 배포 설정.

## 스택

Next.js 16.2 (App Router, React Compiler, standalone) · React 19.2 · TypeScript strict · Prisma 7 + MariaDB 11 · Zod 4 · TanStack Query · Zustand · axios · jose · Tailwind CSS v4 + SCSS · Scalar.

## 시작하기

필요: Node 22.18+ (Docker 이미지는 24), corepack(pnpm 10.18.0), Docker.

```bash
corepack enable
pnpm install
cp .env.example .env                                # 값 채우기 — JWT_SECRET 은 32자 이상
docker compose -f docker-compose.local.yml up -d    # MariaDB 11 (계정 wk_ddl · wk_app 자동 생성)
pnpm prisma migrate dev                             # 스키마 적용 + 클라이언트 생성
pnpm db:seed                                        # 역할 · 메뉴 · 권한 매트릭스 · 관리자 계정
pnpm dev                                            # http://localhost:3000
```

- 관리자 로그인: `.env` 의 `SEED_ADMIN_LOGIN_ID` / `SEED_ADMIN_PASSWORD` → `/login` → `/admin`
- API 문서: http://localhost:3000/api-docs (개발 모드 전용, 운영 404)

## 명령어

| 명령 | 하는 일 |
|------|---------|
| `pnpm dev` / `pnpm build` / `pnpm start` | 개발 서버 / 운영 빌드 / 빌드 실행 |
| `pnpm lint` / `pnpm typecheck` | ESLint / `tsc --noEmit` |
| `pnpm test` | 구조 규칙 guard 테스트 G1~G6 (`src/lib/guards/`) |
| `pnpm prisma generate` / `pnpm prisma migrate dev --name <name>` | 클라이언트 생성 / 마이그레이션 |
| `pnpm db:seed` | 시드 (여러 번 실행해도 같은 결과) |

## 구조

```
src/proxy.ts            /api/* 인증 길목 (Next 16: middleware → proxy)
src/app/                화면(/, /login, /forbidden, /admin, /admin/notices) · api/ · api-docs/
src/components/         common/ · layout/ · auth/ · notice/
src/hooks/              TanStack Query 훅
src/lib/                prisma · config · jwt · auth · rbac-guard · menu-codes · openapi · schemas/ · guards/
prisma/                 schema.prisma · migrations/
scripts/seed.ts         역할 · 메뉴 · 매트릭스 시드
okf/                    지식 번들 (OKF v0.2)
docs/                   아키텍처 · 컨벤션 · 개발 가이드 · 작업 문서
```

## 권한 모델

- 역할: 최고 관리자 · 운영 관리자 · 업체 관리자 · 검사결과 조회자 · 회원 (`src/lib/auth-role.ts`) / 메뉴: 레거시 관리자 화면 기준 24개 (`src/lib/menu-codes.ts`)
- 모든 API 는 `requireMenuPermission`, 관리자 화면은 `requirePageMenuPermission` 을 호출한다. 행이 없거나 비활성이면 거부(fail-closed).
- 자세히: [okf/auth-rbac.md](okf/auth-rbac.md), [docs/system-architecture.md](docs/system-architecture.md)

## 배포

`Dockerfile`(standalone, node 24 alpine) + `docker-compose.yml`(`env_file: .env.${APP_ENV}`) + `Jenkinsfile`
(Checkout → Prepare Env → Guard Test → Docker Build → Stop → Deploy → Health Check `/api/health`).
PR 은 `.github/workflows/pr-agent.yml` 이 리뷰한다 (시크릿 `ANTHROPIC_KEY` 필요).

## AI 에이전트

규칙은 [AGENTS.md](AGENTS.md) (CLAUDE.md 는 `@AGENTS.md` 한 줄). 디자인 규칙은 [DESIGN.md](DESIGN.md).
`.claude/` 에 경로별 rules, 읽기 전용 에이전트(okf-auditor, rbac-reviewer), okf 스킬, 훅(graphify 안내 · okf 신선도 Stop 훅)이 있다.
Stop 훅에는 bash · git · jq 가 필요하다.
