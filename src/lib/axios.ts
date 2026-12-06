// 클라이언트 HTTP 는 이 api 인스턴스만 쓴다. 401 처리는 여기 한 곳만 한다 (AGENTS.md 「인증 · 권한」, guard G3).
import axios from "axios";

export const AUTH_CHANGE_EVENT = "wk:auth-change";
export const LOGIN_FLAG_KEY = "wk:logged-in";

export const api = axios.create({
  baseURL: "/api",
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const challenge = String(error.response.headers["www-authenticate"] ?? "");
      // Basic 챌린지(프록시 인증 등)는 세션 만료가 아니다.
      if (!challenge.toLowerCase().startsWith("basic")) {
        try {
          window.localStorage.removeItem(LOGIN_FLAG_KEY);
        } catch {
          // 저장소 접근이 막힌 브라우저 — 이벤트만 보낸다.
        }
        window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      }
    }
    return Promise.reject(error);
  },
);

/** API 에러 응답 { error } 에서 사용자에게 보여 줄 문자열을 꺼낸다. */
export function extractApiError(error: unknown, fallback = "요청을 처리하지 못했습니다."): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
      return data.error;
    }
    if (error.code === "ECONNABORTED") return "서버 응답이 늦습니다. 잠시 후 다시 시도하세요.";
  }
  return fallback;
}
