# 개발 가이드

## 처음 실행

```bash
corepack enable                       # pnpm 10.18.0
pnpm install
cp .env.example .env                  # 값 채우기 (JWT_SECRET 32자 이상)
docker compose -f docker-compose.local.yml up -d   # MariaDB 11 + 계정 wk_ddl / wk_app
pnpm prisma migrate dev               # 스키마 적용 + 클라이언트 생성
pnpm db:seed                          # 역할 · 메뉴 · 권한 매트릭스 · 관리자 계정
pnpm dev                              # http://localhost:3000
```

관리자 계정은 `.env` 의 `SEED_ADMIN_LOGIN_ID` / `SEED_ADMIN_PASSWORD`.
API 문서: http://localhost:3000/api-docs (개발 전용).

## 새 메뉴(기능) 추가 순서

1. `prisma/schema.prisma` 모델 → `pnpm prisma migrate dev --name <name>`
2. `src/lib/schemas/<domain>.ts` Zod 스키마
3. `src/app/api/<domain>/route.ts`, `[id]/route.ts`, `_constants.ts` — 첫 줄 `requireMenuPermission`
4. `src/lib/openapi.ts` 스펙 등록
5. `src/app/admin/<menu>/page.tsx` — 첫 줄 `requirePageMenuPermission`
6. `src/lib/menu-codes.ts` 의 `MENUS[].path` 지정, `scripts/seed.ts` 매트릭스 → `pnpm db:seed`
7. `pnpm lint && pnpm typecheck && pnpm test && pnpm build`

## 작업 흐름 문서

- 계획: `docs/01-plan/features/<feature>.plan.md` — 근거(Redmine 번호, 결정자·날짜), 고칠 파일, 검증 방법
- 설계: `docs/02-design/features/`
- 분석: `docs/03-analysis/<feature>.analysis.md`
- superpowers 사용 시: `docs/superpowers/specs|plans/YYYY-MM-DD-<topic>.md`
- 끝나면 결론을 `okf/` concept 에 옮긴다.

## 레거시 참고

원본 ASP 사이트는 `C:\qspJP\workspace\wellknown\well-known` (docs/01~07). 메뉴 코드는 그 문서의 PIALMS · 공통 관리자 메뉴에서 가져왔다.
레거시의 SQL 문자열 결합, 평문 비밀번호, 인증 없는 대리 로그인 패턴은 옮기지 않는다.
