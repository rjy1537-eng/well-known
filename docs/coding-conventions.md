# 코딩 컨벤션

| 항목 | 규칙 |
|------|------|
| 타입 | strict, `any` 금지 (`unknown` + 타입 가드), 인터페이스에 `I` 접두사 금지, 타입은 `import type` |
| 파일명 | 컴포넌트·유틸·스토어·타입 모두 kebab-case (`user-card.tsx`, `dialog-store.ts`) |
| export | 페이지·레이아웃은 `export default function`, 재사용 컴포넌트는 named export |
| 서버/클라이언트 | 기본은 Server Component, `"use client"`는 필요한 leaf에만 |
| import 경로 | 항상 `@/` 별칭, `../` 금지 (guard G6, ESLint `no-restricted-imports`) |
| import 순서 | 외부 라이브러리 → 내부 모듈(`@/lib`, `@/components`) → 상대 경로(CSS) |
| Tailwind 클래스 순서 | 레이아웃 → 크기 → 간격 → 타이포 → 색상 → 기타 |
| 다크모드 | `prefers-color-scheme` + 토큰 값 교체 (`src/app/globals.css`) |
| Prisma | 스키마 변경 후 `pnpm prisma generate`, 싱글톤 `@/lib/prisma`만 사용 (guard G4) |
| Zustand | 스토어는 `src/lib/<name>-store.ts`, `use{Domain}Store`, 인터페이스 먼저 정의 |
| TanStack Query | 키는 `["domain"]`, `["domain", id]` 배열 |
| Route Handler | 최상위 try-catch → `toErrorResponse`, 바디는 Zod `safeParse`(`z` 는 `@/lib/zod`), 권한은 `requireMenuPermission` |
| 화면 표시 | 모든 표시는 한글. 역할·메뉴 코드는 그대로 보이지 않고 `getRoleLabel` · `MENUS[].name` 을 쓴다 |
| 권한 | fail-closed: 행 없음 · 비활성 · 모르는 값은 거부 |
| env | `src/lib/config.ts` 한 곳에서만 읽는다 |
| 언어 | 코드 주석·로그·문서는 한국어, 유저 대면 텍스트는 서비스 언어(한국어) |
| 주석 | "왜"를 남긴다: 정책 날짜, 보안 이유, 회귀 이력 |
| 린트 | 커밋 전 `pnpm lint`, 오류 0, `eslint-disable`로 우회 금지 |

## 커밋 메시지

```
<type>: <subject>

<body (선택)>
```

- type: `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `test`. type만 영어, subject·body는 한국어.
- subject는 50자 이내, "~ 추가 / ~ 수정 / ~ 전환"처럼 무엇을 했는지 쓴다. body는 무엇을 왜 바꿨는지 쓰고 빈 줄로 구분한다.
- 예: `feat: JWT 기반 사용자 인증 추가`, `fix: 개발 모드 Prisma 클라이언트 싱글톤 누수 수정`.
- 브랜치: 기본 `develop`, 작업은 `feature/<topic>` → PR → PR-Agent 리뷰 → 머지.
