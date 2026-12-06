import Link from "next/link";

import { LogoutButton } from "@/components/layout/logout-button";
import { getSessionUser } from "@/lib/session";

/** 상단 메뉴. 레거시 상단 메뉴(교육원소개 / KSPIA / 교육프로그램 / 고객센터)는 화면이 생기면 여기에 추가한다. */
export async function Gnb() {
  const user = await getSessionUser();
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-base font-semibold text-brand-strong">
          KSPIA 검사
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              {user.userType === "ADMIN" ? (
                <Link href="/admin" className="text-foreground hover:text-brand">
                  관리자
                </Link>
              ) : null}
              <span className="text-muted">{user.name}님</span>
              <LogoutButton />
            </>
          ) : (
            <Link href="/login" className="text-foreground hover:text-brand">
              로그인
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
