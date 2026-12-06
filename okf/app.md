---
type: Application
title: well-known
description: KSPIA 레거시 ASP 사이트(kspia.net)를 옮겨 갈 Next.js 16 풀스택 골격. 지금은 인증 · RBAC · 공지사항 샘플 CRUD 만 있다.
resource: https://github.com/rjy1537-eng/well-known
tags: [kspia, fullstack, nextjs]
sources:
  - { id: package-json, resource: ../package.json, title: Dependency manifest }
  - { id: next-config, resource: ../next.config.ts, title: Next 설정 }
  - { id: prisma-schema, resource: ../prisma/schema.prisma, title: DB 스키마 }
  - { id: config, resource: ../src/lib/config.ts, title: env 단일 지점 }
generated: { by: claude-code/opus-5.5, at: 2026-12-06T16:47:00Z }
---

# Stack

설치 버전은 `pnpm-lock.yaml` 기준(2026-12-06).

| Piece | Version | Notes |
|-------|---------|-------|
| next | 16.2.0 | App Router, `output: "standalone"`, `reactCompiler: true` |
| react / react-dom | 19.2.3 | babel-plugin-react-compiler 1.0.0 |
| prisma / @prisma/client / @prisma/adapter-mariadb | 7.10.1 | generator `prisma-client` → `src/generated/prisma` |
| zod | 4.6.7 | `src/lib/schemas/`, 진입점 `src/lib/zod.ts` (한국어 로케일) |
| jose | 6.3.0 | HS256 JWT |
| @tanstack/react-query | 5.108.6 | staleTime 60초, retry false |
| zustand | 5.1.0 | `src/lib/dialog-store.ts` |
| axios | 1.22.0 | baseURL `/api`, timeout 15초 |
| tailwindcss / sass | 4.3.5 / 1.108.2 | |
| @scalar/nextjs-api-reference | 0.10.20 | `/api-docs` (운영 404) |
| pnpm | 10.18.0 | `packageManager` |
| Node | Docker 24.22.1-alpine, engines `>=22.18` | |
| DB | MariaDB 11 | 로컬은 `docker-compose.local.yml` |

# Layout

* `src/proxy.ts` - `/api/*` 인증 길목 (Next 16 의 middleware 후속). 자세한 것은 [인증 · 권한](/auth-rbac.md).
* `src/app/` - 화면: `/`, `/login`, `/forbidden`, `/admin`(대시보드), `/admin/notices`. API: `api/auth/{login,logout,me,2fa/verify}`, `api/health`, `api/openapi`, `api/notices`, `api/notices/[id]`. 문서: `api-docs`.
* `src/lib/` - 공통 길목: `prisma.ts`, `zod.ts`(한국어 오류 로케일), `config.ts`, `errors.ts`, `api-error.ts`, `axios.ts`, `jwt.ts`, `session.ts`, `auth.ts`, `auth-role.ts`, `rbac-guard.ts`, `menu-codes.ts`, `openapi.ts`, `schemas/`, `guards/`.
* `src/components/` - `common/`(button, text-field, page-header, empty-state, alert-dialog), `layout/`(gnb, admin-nav, footer, logout-button, auth-watcher), `auth/`, `notice/`.
* `scripts/seed.ts` - 역할 5 · 메뉴 30(그룹 6 + 메뉴 24) · 권한 56행 · 관리자 계정 upsert. 정의에서 빠진 메뉴는 비활성화, 기본 매트릭스에 없는 칸은 행 삭제.

# 공통 길목

* 응답: 성공 `{ data }`, 실패 `{ error, issues? }` — `src/lib/api-error.ts`.
* 오류 변환: `toErrorResponse(tag, error)` — `ConfigError` 500, `HttpError` 는 그 status.
* DB: `src/lib/prisma.ts` 지연 싱글톤, `PrismaMariaDb`(connectionLimit 10, queryTimeout 30초). 개발 모드는 `globalThis` 에 캐시.
* HTTP: 화면은 `@/lib/axios` 의 `api` 만. 401 은 인터셉터가 로그인 표시를 지우고 `AUTH_CHANGE_EVENT` 를 보내며, `AuthWatcher` 가 `/login?next=` 로 보낸다.
* 비밀번호: scrypt `salt:hash`, `timingSafeEqual` 비교 — `src/lib/password.ts`.

# 환경변수

런타임 값은 `src/lib/config.ts` 만 읽는다. 예외: `DATABASE_URL` 은 `prisma.config.ts`, `ALLOWED_DEV_ORIGINS` 는 `next.config.ts`, `SEED_ADMIN_*` 는 `scripts/seed.ts`. 목록은 `.env.example` (`SMTP_*` 는 자리만 있고 아직 읽는 코드가 없다).

| 변수 | 용도 | 필수 |
|------|------|------|
| DATABASE_URL | Prisma CLI (DDL 계정 wk_ddl) | migrate 시 |
| DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME | 런타임 (DML 계정 wk_app) | 예 |
| JWT_SECRET | JWT 서명, 32자 미만이면 ConfigError → 500 | 예 |
| OTP_SECRET | 2FA (아직 501) | |
| SITE_URL, UPLOAD_DIR, BATCH_API_TOKEN, ALLOWED_DEV_ORIGINS | 링크 · 업로드 · 배치 · dev | 선택 |
| SEED_ADMIN_LOGIN_ID, SEED_ADMIN_PASSWORD | `pnpm db:seed` 관리자 계정 | 시드 시 |

# 아직 없는 것

* 2FA: `/api/auth/2fa/verify` 는 501. 로그인은 `twoFactor: "none"` 으로 발급한다.
* 대시보드·공지 외 메뉴 22개는 `path: null` — 관리자 메뉴에 "준비 중" 으로만 보인다.
* 레거시 데이터 이관 (레거시 비밀번호는 평문이라 이관 시 재설정 필요 — `prisma/schema.prisma` 주석).
