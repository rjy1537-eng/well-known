import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-20 text-center">
      <h1 className="text-xl font-semibold text-foreground">접근 권한이 없습니다</h1>
      <p className="mt-2 text-sm text-muted">이 화면을 볼 권한이 없습니다. 필요하면 관리자에게 권한을 요청하세요.</p>
      <Link href="/" className="mt-6 inline-block text-sm text-brand hover:underline">
        처음으로
      </Link>
    </main>
  );
}
