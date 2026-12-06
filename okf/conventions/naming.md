---
type: Convention
title: 네이밍 규칙
description: DB(테이블·컬럼) · API(경로·JSON) · FRONT(파일·컴포넌트·쿼리 키) 세 계층의 이름 규칙과 용어 대응표.
tags: [convention, naming]
generated: { by: claude-code/opus-5.5, at: 2026-12-06T16:34:25Z }
---

근거: `prisma/schema.prisma` 머리 주석, `docs/coding-conventions.md`, 현재 코드 (2026-12-06 골격 구성).

# 계층별 규칙

| 계층 | 대상 | 규칙 | 예 |
|------|------|------|----|
| DB | 테이블 | snake_case 단수 (`@@map`) | `role_menu_permission` |
| DB | 컬럼 | snake_case (`@map`) | `login_id`, `is_active`, `created_at` |
| Prisma | 모델 | PascalCase 단수 | `RoleMenuPermission` |
| Prisma | 필드 | camelCase. 불리언은 `is*` / `can*` | `isPublished`, `canRead` |
| Prisma | 감사 컬럼 | `createdAt`(UTC_TIMESTAMP(3)) · `updatedAt`(@updatedAt) · `createdBy` · `updatedBy` | |
| 코드 값 | 역할 · 메뉴 코드 | UPPER_SNAKE_CASE 문자열, 메뉴 그룹은 `GRP_` 접두사 | `CP_MANAGER`, `NOTICE`, `GRP_CS` |
| API | 경로 | `/api/<도메인 복수>` · `/api/<도메인>/[id]` | `/api/notices/3` |
| API | JSON | camelCase, 날짜는 ISO 문자열. 성공 `{ data }`, 실패 `{ error, issues? }` | `{ data: { items, total, page, pageSize } }` |
| API | 헤더 | `x-user-*` 소문자 kebab | `x-user-role` |
| FRONT | 파일 | kebab-case | `notice-manager.tsx`, `dialog-store.ts` |
| FRONT | 컴포넌트 | PascalCase named export (페이지는 default) | `NoticeManager` |
| FRONT | 훅 · 스토어 | `use<Domain>` · `use<Domain>Store` | `useNotices`, `useDialogStore` |
| FRONT | 쿼리 키 | `["domain", …]` | `["notices", { page, pageSize }]` |
| FRONT | 관리자 화면 경로 | `/admin/<도메인 복수>` | `/admin/notices` |

# 용어 대응표

| 한국어 | DB | Prisma / API | 레거시 |
|--------|----|--------------|--------|
| 사용자(계정) | `user` | `User` | `TWOS_MEMBER_MASTER`(회원) + `TWOS_ADMIN_MEMBER`(관리자) |
| 역할 | `role` | `Role`, `roleCode` | `ADMIN_MEMBER_AUTHORITY` 권한코드 |
| 메뉴 | `menu` | `Menu`, `menuCode` | `ADMIN_MENU_SUB` |
| 메뉴 권한 | `role_menu_permission` | `RoleMenuPermission` | |
| 공지사항 | `notice` | `Notice`, `/api/notices` | `TWOS_BOARD_*` 고객센터 뉴스 게시판 |
| 사용자 유형 | `user_type` | `userType` (MEMBER · ADMIN) | 회원 / 관리자 테이블 구분 |
