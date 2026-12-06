---
type: Application
title: 인증 · 권한
description: /api 길목(proxy) → JWT 쿠키 → X-User-* 헤더 → 역할 × 메뉴 매트릭스. 공개 경로와 그 이유, 역할 · 메뉴 코드, 매트릭스 시드.
tags: [auth, rbac, nextjs]
sources:
  - { id: proxy, resource: ../src/proxy.ts, title: API 인증 길목 (Next 16 proxy) }
  - { id: auth, resource: ../src/lib/auth.ts, title: requireAuth · requireMenuPermission · resolveMenuPermission }
  - { id: rbac-guard, resource: ../src/lib/rbac-guard.ts, title: requirePageMenuPermission · 관리자 메뉴 }
  - { id: auth-role, resource: ../src/lib/auth-role.ts, title: 역할 상수 · 폴백 }
  - { id: jwt, resource: ../src/lib/jwt.ts, title: 토큰 · 세션 쿠키 }
  - { id: menu-codes, resource: ../src/lib/menu-codes.ts, title: 메뉴 코드 }
  - { id: seed, resource: ../scripts/seed.ts, title: 역할 · 메뉴 · 매트릭스 시드 }
generated: { by: claude-code/opus-5.5, at: 2026-12-06T16:47:00Z }
---

# 세션

* jose HS256 JWT, issuer `well-known`, 유효 8시간. httpOnly 쿠키 `wk_session` (`sameSite: lax`, 운영에서만 `secure`).
* 페이로드: `userId`, `loginId`, `name`, `userType`(MEMBER|ADMIN), `authRole`, `twoFactor`(none|pending|verified). 검증은 Zod `safeParse`.
* 로그인(`POST /api/auth/login`)은 아이디 · 비밀번호 · 비활성 계정 모두 같은 401 문구를 돌려준다. 지금은 `twoFactor: "none"` 으로만 발급한다.

# API 길목 — `src/proxy.ts` (matcher `/api/:path*`)

1. 들어온 `X-User-*` 헤더를 먼저 지운다 (위조 방지, guard G5).
2. 공개 경로면 통과.
3. 토큰 없음 · 검증 실패 → 401. `twoFactor: pending` 인데 `TWO_FACTOR_PATHS` 가 아니면 → 403. 역할을 정할 수 없으면 → 403. `JWT_SECRET` 문제(ConfigError) → 500.
4. `x-user-id`, `x-user-login-id`, `x-user-name`(URI 인코딩), `x-user-type`, `x-user-role` 주입.

| 공개 경로 (`PUBLIC_PATHS`) | 이유 |
|------|------|
| `/api/auth/login` | 로그인 자체 |
| `/api/auth/logout` | 만료된 토큰으로도 쿠키를 지울 수 있어야 한다 |
| `/api/health` | 배포 헬스체크 (Jenkins, docker) |
| `/api/openapi` | API 스펙 — 운영에서는 route 가 404 |

`PUBLIC_GET_PATTERNS` 는 비어 있다. `TWO_FACTOR_PATHS`: `/api/auth/me`, `/api/auth/2fa/verify` (둘 다 `requireAuth` 만 쓴다).

# 권한 판정

* Route Handler: `requireMenuPermission(headers, menuCode, action)` → 헤더 없음 401, 권한 없음 403 (guard G1).
* 화면: `requirePageMenuPermission(menuCode, action)` → 세션 없음 `/login`, 권한 없음 `/forbidden` (guard G2). `/admin` 레이아웃은 읽을 수 있는 메뉴가 하나도 없으면 `/forbidden`.
* `resolveMenuPermission(roleCode, menuCode)`: `RoleMenuPermission` 행이 없거나, 역할 또는 메뉴가 `isActive = false` 면 전부 false (fail-closed).
* 역할 결정: `User.roleCode` 가 있으면 그것, 없으면 `userType` 폴백(ADMIN→ADMIN, MEMBER→MEMBER), 모르는 값은 null → 403.
* 401 을 화면에서 처리하는 곳은 `src/lib/axios.ts` 인터셉터뿐 (guard G3).

* 화면에는 코드 대신 한글 이름만 보인다 — 역할은 `getRoleLabel`(`AUTH_ROLE_LABEL`), 메뉴는 `MENUS[].name`.

# 역할 (`src/lib/auth-role.ts`)

근거: 레거시 `well-known/docs/03-admin.md` §1 권한 모델, `admin/include/admin_set.asp`, `admin/_admin/comuser/Admin/admin_member.asp`, `admin/_admin/left.asp`.

| 코드 | 화면 이름 | 레거시 대응 | 기본 권한 (`scripts/seed.ts`) |
|------|-----------|-------------|------|
| SUPER_ADMIN | 최고 관리자 | 관리자 구분 Admin · 권한코드 99 (모든 CP·지사 데이터) | 모든 메뉴 전체 권한 |
| ADMIN | 운영 관리자 | 관리자 구분 Admin · 권한코드 95 | 모든 메뉴 전체 권한. 단 관리자 계정·권한·메뉴 관리는 조회만 (레거시도 자기 권한코드 이하만 부여 가능) |
| CP_MANAGER | 업체 관리자 | 관리자 구분 Manager (업체별 관리자, `TWOS_CP_MANAGER_MASTER`) — 자기 CP 데이터만 | 대시보드 · 통합회원 관리 · 검사회원 관리 · 통계 관리 · KSPIA 신청 결제관리 · 교재 신청 결제관리 조회 |
| PIA_VIEWER | 검사결과 조회자 | `nonghyup` 계정 하드코딩(「검사회원관리」 하나만 표시) | 대시보드 · 검사회원 관리 조회 |
| MEMBER | 회원 | 사용자 사이트 회원 (`TWOS_MEMBER_MASTER`) | 관리자 메뉴 권한 없음 |

* 옮기지 않은 레거시 구분: Teacher · Center (PLMS 잔재), 로그인 유형 teacher/manager/center (도메인 상수가 없어 항상 admin 이었다).
* 매트릭스는 행이 있는 칸만 권한이 있다. 시드는 기본 매트릭스에 없는 칸의 행을 지우고, 코드 정의에서 빠진 메뉴(CP_BRANCH, PIA_QUESTION)는 비활성화한다.

# 메뉴 (`src/lib/menu-codes.ts`)

근거: 레거시 `well-known/docs/03-admin.md` §3 서브시스템 중 「사용 중」인 PIALMS · comuser. 이름은 레거시 화면 제목(`title_01`).
PLMS · SLMS · STLMS · CONTENT · ZeroPMS · Imsi · APP · Code · event · postscript 는 잔재라 옮기지 않았다.

| 그룹 | 코드 | 화면 이름 | 레거시 화면 | 경로 |
|------|------|-----------|-------------|------|
| 홈 | DASHBOARD | 대시보드 | (신규 — 레거시 첫 화면은 통합회원 관리) | `/admin` |
| 회원 관리 | MEMBER | 통합회원 관리 | `comuser/Mem/mem_list.asp` | 준비 중 |
| 회원 관리 | TEMP_ACCOUNT | 임시계정 등록 | `PIALMS/settlement/pia_temp_member_master.asp` | 준비 중 |
| 검사 관리 | PIA_TEST | 검사회원 관리 | `PiaTest/PiaTest_List.asp` (+ 엑셀, 결과 리포트) | 준비 중 |
| 검사 관리 | PIA_STATS | 통계 관리 | `PiaTest/PiaTest_stats.asp` | 준비 중 |
| 검사 관리 | PIA_QUESTION_C | 인성검사 문항 관리 | `PiaPaper/Pia_Paper_Cmaster(_Junior).asp` | 준비 중 |
| 검사 관리 | PIA_QUESTION_I | 지능검사 문항 관리 | `PiaPaper/Pia_Paper_iMaster.asp` | 준비 중 |
| 검사 관리 | PIA_TRUST | 신뢰도 설정 | `PiaTest/Pia_Trust_master.asp` | 준비 중 |
| 검사 관리 | PIA_EXPLAIN | 검사지 해설문 관리 | `PiaTest/PiaTest_Explain_list.asp` | 준비 중 |
| 신청·결제 관리 | SETTLEMENT | KSPIA 신청 결제관리 | `settlement/pia_settlement_master.asp` | 준비 중 |
| 신청·결제 관리 | EXAM_REQUEST | 시험 관리 | `settlement/pia_exam_request_master.asp` (우리글 활용능력 9991) | 준비 중 |
| 신청·결제 관리 | CERT_REQUEST | 자격증신청 관리 | `settlement/pia_certificate_request_master.asp` (9992) | 준비 중 |
| 신청·결제 관리 | STUDY_REQUEST | 수강신청 관리 | `settlement/pia_study_request_master.asp` | 준비 중 |
| 신청·결제 관리 | BOOK_SETTLEMENT | 교재 신청 결제관리 | `settlement/pia_mall_settlement_master.asp` | 준비 중 |
| 고객센터 | NOTICE | 공지사항 | (샘플 CRUD — 레거시는 게시판 뉴스) | `/admin/notices` |
| 고객센터 | BOARD | 게시판 관리 | `Community/bbs/admin_board(_category, _sub).asp` | 준비 중 |
| 고객센터 | INQUIRY | 1:1 상담 관리 | `Community/bbs/board_one.asp` | 준비 중 |
| 고객센터 | SMS | SMS 관리 | `Sms/Sms_Message_*.asp`, `message/*` | 준비 중 |
| 시스템 관리 | ADMIN_ACCOUNT | 관리자 계정 관리 | `comuser/Admin/admin_member.asp` | 준비 중 |
| 시스템 관리 | ROLE_PERMISSION | 관리자 권한 관리 | `comuser/Admin/admin_authority.asp` | 준비 중 |
| 시스템 관리 | MENU | 관리자 메뉴 관리 | `comuser/Admin_Menu/admin_menu.asp` | 준비 중 |
| 시스템 관리 | CP | CP(제휴사) 관리 | `comuser/Admin/cp_list.asp` | 준비 중 |
| 시스템 관리 | BRANCH | 지사/지국 관리 | `comuser/Admin/branch_list.asp` | 준비 중 |
| 시스템 관리 | CP_ADMIN | 업체별 관리자 관리 | `comuser/Admin/manager_list.asp` | 준비 중 |

# 아직 없는 것

* 2FA 검증(`/api/auth/2fa/verify` 501), 로그인 실패 횟수 제한(rate limit), 권한 관리 화면.
* 업체 관리자의 데이터 범위 제한(자기 CP · 지사만) — 레거시 `useCP` · `useBranch` 대응. `User` 에 CP · 지사 컬럼이 아직 없어 지금은 메뉴 권한만 나뉜다.
