---
paths:
  - "src/app/**/*.tsx"
  - "src/components/**/*.tsx"
---
### React Compiler 규칙 (reactCompiler: true)
- `useEffect` 안에서 `setState` 하지 않는다. 렌더 중 `setState` 도 금지. 파생값으로 계산하거나 `key` 로 리마운트한다.
- `useMemo` · `useCallback` 을 습관적으로 쓰지 않는다 — 컴파일러가 메모이즈한다.
- 렌더 중 ref 를 읽거나 쓰지 않는다. props·state 를 직접 변경하지 않는다.
- 규칙 위반을 `eslint-disable` 로 우회하지 않는다.

### 화면 규칙
- 화면은 `src/components/common/` 을 먼저 쓴다. 색은 `globals.css` 토큰(Tailwind `bg-brand` 등)만.
- HTTP 는 `@/lib/axios` 의 `api` 만. 화면 코드에서 401 을 분기하지 않는다 (guard G3).
- 읽기 전용 데이터는 Server Component 에서 Prisma 직접, 인터랙션은 Query + Route Handler, UI 상태는 Zustand.
- alert 대신 `useDialogStore().showAlert` (레거시 MsgBack/MsgLocation 대체).
