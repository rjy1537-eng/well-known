"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { AUTH_CHANGE_EVENT } from "@/lib/axios";

/** axios 인터셉터가 세션 만료를 알리면 로그인 화면으로 보낸다. 화면 코드는 401 을 다루지 않는다. */
export function AuthWatcher() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handle = () => {
      if (pathname !== "/login") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    };
    window.addEventListener(AUTH_CHANGE_EVENT, handle);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, handle);
  }, [pathname, router]);

  return null;
}
