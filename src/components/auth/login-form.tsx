"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/common/button";
import { TextField } from "@/components/common/text-field";
import { api, extractApiError, LOGIN_FLAG_KEY } from "@/lib/axios";
import type { CurrentUser } from "@/lib/schemas/auth";
import type { ApiSuccess } from "@/types/api";

export function LoginForm({ next }: { next: string | null }) {
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const { data } = await api.post<ApiSuccess<CurrentUser>>("/auth/login", { loginId, password });
      try {
        window.localStorage.setItem(LOGIN_FLAG_KEY, "1");
      } catch {
        // 저장소 접근이 막힌 브라우저 — 세션은 쿠키로 유지된다.
      }
      router.replace(next ?? (data.data.userType === "ADMIN" ? "/admin" : "/"));
      router.refresh();
    } catch (requestError) {
      setError(extractApiError(requestError, "로그인하지 못했습니다."));
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
      <TextField
        id="loginId"
        label="아이디"
        autoComplete="username"
        value={loginId}
        onChange={(event) => setLoginId(event.target.value)}
        required
      />
      <TextField
        id="password"
        label="비밀번호"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      {error ? (
        <p role="alert" className="rounded bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending || !loginId || !password} className="h-10">
        {pending ? "로그인 중…" : "로그인"}
      </Button>
    </form>
  );
}
