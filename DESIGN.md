# Design System: well-known

## Overview
**Creative North Star: "오래 보는 관리 화면은 조용하게, 결정은 한눈에"**
협회 운영자가 하루 종일 쓰는 관리자 화면이 주 사용처다. 장식보다 읽기 쉬움 · 일관된 밀도 · 명확한 상태 표시를 우선한다.

## Colors
토큰은 `src/app/globals.css` 의 CSS 변수에서만 정의하고, Tailwind 에서는 `@theme inline` 의 `--color-*` 이름(`bg-brand`, `text-muted` …)으로 쓴다. 다크 모드는 `prefers-color-scheme` 로 같은 이름의 값을 바꾼다.

### Primary / Secondary / Neutral
- **Brand** (#008ad5, `--color-brand`): 주요 버튼 · 링크 · 선택 상태. 본문 텍스트에는 쓰지 않는다.
- **Brand Strong** (#003c56, `--color-brand-strong`): 머리글 · 강조 제목. 넓은 배경에는 쓰지 않는다.
- **Brand Soft** (#e6f4fb, `--color-brand-soft`): 선택된 행 · 활성 메뉴 배경.
- **Background** (#f6f8fa, `--color-background`) / **Surface** (#ffffff, `--color-surface`): 페이지 바탕 / 카드 · 표 · 폼.
- **Foreground** (#1c2530) / **Muted** (#5f6b78) / **Line** (#e1e6ec): 본문 / 보조 텍스트 / 구분선 · 테두리.
- **Danger** (#c8372d, `--color-danger`) + **Danger Soft**: 삭제 · 오류. **Success** (#2f7d5b): 완료 · 게시 상태.

### Named Rules
**The Legacy Blue Rule.** 브랜드 색은 레거시 kspia.net 2018 리뉴얼 CSS(built_201805)의 #008ad5 · #003c56 을 그대로 쓴다. 예외: 다크 모드 값(#3aa9e6 · #a8dcf7)은 대비를 위해 새로 정했다(2026-12-06 골격 구성 시, 확인 필요).
**The Token-Only Rule.** 컴포넌트에 hex 를 직접 쓰지 않는다. 새 색이 필요하면 globals.css 에 토큰을 먼저 추가한다.

## Typography
- 본문: `--font-sans` (Geist → Apple SD Gothic Neo → Malgun Gothic). 코드 · 숫자 열: `--font-mono`.
- 긴 본문(공지 내용 등)은 `.wk-prose` (`src/style/_contents.scss`).

## Layout
- 공통 머리 `Gnb`, 바닥 `Footer`. 관리자는 왼쪽 `AdminNav`(메뉴 그룹 · 권한 있는 메뉴만) + 오른쪽 본문.
- 페이지 머리는 `PageHeader`(제목 · 설명 · 오른쪽 동작).

## Elevation & Depth
- 그림자 대신 `--color-line` 테두리로 면을 나눈다.

## Shapes
- 버튼 · 입력 · 카드 모서리는 Tailwind `rounded`(4px) 로 통일한다.

## Components
`src/components/common/` 을 먼저 쓴다.
- **Button** (`button.tsx`): primary · secondary · danger.
- **TextField / TextAreaField** (`text-field.tsx`): 라벨 · 오류 메시지 포함.
- **PageHeader**, **EmptyState**, **AlertDialog** (`useDialogStore().showAlert` 로 띄운다 — 레거시 MsgBack/MsgLocation 대체).

## Do's and Don'ts
- Do: 빈 목록에는 EmptyState, 위험한 동작(삭제)은 확인 후 실행.
- Don't: 브라우저 `alert()` · 인라인 hex · 화면 코드의 401 분기.
