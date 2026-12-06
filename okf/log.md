# Bundle history

## 2026-12-06
* **Update**: [인증 · 권한](/auth-rbac.md) — 역할을 레거시 관리자 구분(Admin 99·95, Manager, nonghyup)에 맞춰 5개로, 메뉴를 레거시 PIALMS · comuser 화면 제목 기준 24개로 다시 나눴다. 화면 표시는 한글 이름만(사용자 요청 2026-12-06). 근거: `well-known/docs/03-admin.md` · 레거시 admin 소스.
* **Update**: [well-known](/app.md) — Zod 오류 메시지를 한국어 로케일로(`src/lib/zod.ts`), 시드 수치 갱신.
* **Create**: OKF 번들 골격과 [well-known](/app.md), [인증 · 권한](/auth-rbac.md), [네이밍 규칙](/conventions/naming.md), [공지사항 관리](/screens/admin-notices.md) concept 을 만들었다 — Next.js 골격 구축 14단계 중 13단계, 코드에서 확인한 사실만 적었다.
