import Link from "next/link";

// 사용자 사이트 메인. 레거시 index.asp(2018 리뉴얼 메인)를 옮길 자리다 — 지금은 골격만 둔다.
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16">
      <p className="text-sm font-medium text-brand">바른인성교육원</p>
      <h1 className="mt-2 text-3xl font-semibold text-brand-strong">KSPIA 검사</h1>
      <p className="mt-3 max-w-xl text-muted">
        유아부터 성인까지 인성·지능·적성(진로)을 진단하는 온라인 검사입니다. 검사 신청과 결과 조회 화면은 준비 중입니다.
      </p>
      <Link
        href="/login"
        className="mt-8 inline-flex h-10 items-center rounded bg-brand px-5 text-sm font-medium text-white hover:bg-brand-strong"
      >
        로그인
      </Link>
    </main>
  );
}
