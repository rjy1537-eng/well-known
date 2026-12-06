import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getSessionUser } from "@/lib/session";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

/** 같은 사이트 안의 경로만 허용한다 (오픈 리다이렉트 방지). */
function safeNext(next: string | undefined): string | null {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const next = safeNext((await searchParams).next);
  const user = await getSessionUser();
  if (user) redirect(next ?? (user.userType === "ADMIN" ? "/admin" : "/"));

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="text-xl font-semibold text-foreground">로그인</h1>
      <p className="mt-1 text-sm text-muted">KSPIA 검사 계정으로 로그인하세요.</p>
      <LoginForm next={next} />
    </main>
  );
}
