---
type: Screen
title: 공지사항 관리 (구현)
description: /admin/notices 목록 · 등록 · 게시 전환 · 삭제. 메뉴 NOTICE 권한으로 버튼을 가른다. 수정 폼은 아직 없다.
tags: [cs, screen]
status: draft
generated: { by: claude-code/opus-5.5, at: 2026-12-06T16:34:25Z }
sources:
  - id: page
    resource: ../../src/app/admin/notices/page.tsx
    title: 화면 진입 — 권한 가드
  - id: manager
    resource: ../../src/components/notice/notice-manager.tsx
    title: 등록 폼 · 목록 · 페이지 이동
  - id: list-api
    resource: ../../src/app/api/notices/route.ts
    title: GET 목록 · POST 등록
  - id: item-api
    resource: ../../src/app/api/notices/[id]/route.ts
    title: GET · PATCH · DELETE
---

# 권한

* 진입: `requirePageMenuPermission(NOTICE, "read")` — 없으면 `/forbidden`.
* 등록 폼은 `canCreate`, 게시 전환은 `canUpdate`, 삭제는 `canDelete` 일 때만 보인다. API 도 같은 액션으로 다시 확인한다 (GET read · POST create · PATCH update · DELETE delete).

# 데이터

| 화면 칸 | api 필드 | 비고 |
|---------|----------|------|
| 제목 | `title` | 1~200자 |
| 내용 | `content` | 1~20,000자 |
| 상단 고정 | `isPinned` | 목록 정렬 1순위 |
| 게시 | `isPublished` | 등록 시 true |
| 등록일 | `createdAt` | Asia/Seoul 로 표시 |

* 목록: `GET /api/notices?page&pageSize` → `{ items, total, page, pageSize }`. 정렬 `isPinned desc, createdAt desc`. pageSize 기본 20, 최대 100.
* 오류는 `useDialogStore().showAlert` 로 띄운다.

# 빠진 것 · 다음 작업

* 제목 · 내용 수정 폼 (API `PATCH` 는 있다).
* 사용자 사이트 쪽 공지 노출 화면.
