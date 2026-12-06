---
paths:
  - "src/app/api/**/*.ts"
  - "src/lib/schemas/**"
  - "src/lib/{jwt,auth,config,openapi}.ts"
  - "src/proxy.ts"
---
### API 개발 규칙

#### 새 기능 추가 순서
1. `prisma/schema.prisma` 모델 정의 → `pnpm prisma migrate dev --name <name>`
2. `src/lib/schemas/<domain>.ts` 에 Zod 스키마
3. `src/app/api/<domain>/route.ts`, `[id]/route.ts`, `_constants.ts`
4. `src/lib/openapi.ts` 스펙 갱신
5. `src/app/admin/<menu>/page.tsx` (첫 줄 `requirePageMenuPermission`)
6. `src/lib/menu-codes.ts` 의 `MENUS[].path` 와 `scripts/seed.ts` 매트릭스 → `pnpm db:seed`

#### Route Handler
- 최상위 `try { … } catch (error) { return toErrorResponse("METHOD /api/path", error); }`.
- 첫 줄은 `requireMenuPermission(request.headers, MENU, action)` → `if (auth instanceof NextResponse) return auth;`
  공개 경로는 `src/proxy.ts` 의 `PUBLIC_PATHS` 에 이유 주석과 함께 넣는다 (guard G1 이 읽는다).
- 바디는 `readJsonBody` 로 unknown 으로 받고 Zod `safeParse`. `as` 단언 금지. `z` 는 `@/lib/zod` 에서 가져온다(한국어 오류 메시지).
- 응답은 `jsonData(data, status)` = `{ data }`, 실패는 `jsonError` = `{ error, issues? }`.
- 미구현은 501. 외부 응답·DB enum 불일치는 502.
- 라우트를 추가·변경하면 `src/lib/openapi.ts` 도 고친다.

#### 보안 (PR 리뷰에서 반복 지적되면 여기 누적한다)
- 로그는 한국어 `[METHOD /api/path]` 접두사. 비밀번호·토큰·이메일·전화번호 등 PII 를 로그에 남기지 않는다.
- 권한·설정 판단은 fail-closed: 행 없음·비활성·모르는 값 → 거부.
- 비밀 값 비교는 `crypto.timingSafeEqual`.
- 사용자 입력을 HTML 로 내보낼 때는 이스케이프한다 (메일 템플릿 포함).
- 날짜는 DB 에 UTC 로 저장하고, 화면 표시는 Asia/Seoul(+09:00) 로 변환한다.
- env 는 `src/lib/config.ts` 에서만 읽는다.
- 레거시 kspia.net 의 SQL 인젝션·평문 비밀번호·인증 없는 대리 로그인 같은 패턴을 옮기지 않는다.
