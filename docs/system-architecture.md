# 시스템 아키텍처

상세 청사진은 [architecture/nextjs.md](architecture/nextjs.md), 에이전트 설정은 [architecture/common.md](architecture/common.md).

## 요청 흐름

```
브라우저 ──(쿠키 wk_session)──▶ src/proxy.ts  (/api/:path*)
  1. X-User-* 헤더 삭제 (위조 방지)
  2. PUBLIC_PATHS / PUBLIC_GET_PATTERNS → 통과
  3. JWT 검증 실패 401 · 2FA 미완료 403 (TWO_FACTOR_PATHS 제외) · 설정 오류 500
  4. x-user-id · login-id · name · type · role 주입
        ▼
Route Handler (src/app/api/**/route.ts)
  requireMenuPermission(headers, MENU, action)
    → RoleMenuPermission(roleCode × menuCode) 조회, 역할·메뉴 isActive 확인
    → 없으면 403 (fail-closed)
        ▼
Prisma (src/lib/prisma.ts 싱글톤, @prisma/adapter-mariadb) ──▶ MariaDB 11
```

화면(`src/app/admin/**/page.tsx`)은 proxy 를 거치지 않으므로 Server Component 첫 줄에서
`requirePageMenuPermission(MENU, "read")` 가 세션 쿠키를 직접 확인한다. 세션이 없으면 `/login`, 권한이 없으면 `/forbidden`.

## 데이터 모델

| 모델 | 역할 |
|------|------|
| User | 로그인 계정. `userType`(MEMBER/ADMIN), `roleCode`, scrypt `passwordHash` |
| Role | SUPER_ADMIN(최고 관리자) · ADMIN(운영 관리자) · CP_MANAGER(업체 관리자) · PIA_VIEWER(검사결과 조회자) · MEMBER(회원) |
| Menu | 메뉴 코드 · 그룹(parentCode) · 경로 · 정렬 |
| RoleMenuPermission | 역할 × 메뉴 × canRead/Create/Update/Delete |
| Notice | 샘플 CRUD 도메인 |

## DB 계정

| 계정 | 권한 | 쓰는 곳 |
|------|------|---------|
| wk_ddl | 전체 | `DATABASE_URL` — `prisma migrate` |
| wk_app | SELECT · INSERT · UPDATE · DELETE | `DB_*` — 런타임 |

## 배포

Jenkins: Checkout → Prepare Env(Credentials → `.env.development`) → Guard Test → Docker Build(standalone) → Stop → Deploy(docker compose) → Health Check(`/api/health`).
