"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { api, LOGIN_FLAG_KEY } from "@/lib/axios";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    try {
      await api.post("/auth/logout");
    } finally {
      try {
        window.localStorage.removeItem(LOGIN_FLAG_KEY);
      } catch {
        // 저장소 접근이 막힌 브라우저 — 쿠키는 서버가 지웠다.
      }
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className="text-sm text-muted hover:text-foreground disabled:opacity-50"
    >
      로그아웃
    </button>
  );
}
