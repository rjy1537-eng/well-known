---
paths:
  - "src/**/*.{ts,tsx,css,scss}"
  - "prisma/**"
  - "scripts/**"
---
### 코딩 컨벤션 요약
상세는 @docs/coding-conventions.md 를 따른다.

- strict TS, `any` 금지(unknown + 타입 가드), 타입은 `import type`, 인터페이스에 `I` 접두사 금지.
- 파일명 kebab-case. 페이지·레이아웃은 `export default function`, 재사용 컴포넌트는 named export.
- import 는 `@/` 별칭만, `../` 금지 (guard G6). 순서: 외부 → `@/` 내부 → 상대(CSS).
- 기본은 Server Component, `"use client"` 는 필요한 leaf 에만.
- Prisma 는 `@/lib/prisma` 싱글톤만 (guard G4). 스키마 변경 후 `pnpm prisma generate`.
- Zustand 스토어는 `src/lib/<name>-store.ts`, 훅 이름 `use<Domain>Store`, 인터페이스 먼저.
- TanStack Query 키는 `["domain"]`, `["domain", id]`.
- 주석·로그·문서는 한국어, "왜"를 남긴다. 커밋 전 `pnpm lint` 오류 0, `eslint-disable` 금지.
