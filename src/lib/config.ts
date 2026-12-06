// 모든 환경변수 읽기는 이 파일 한 곳에서 한다. 값은 호출 시점에 읽는다
// (next build 가 런타임 env 없이도 통과해야 하므로 모듈 로드 시 검증하지 않는다).
import { ConfigError } from "@/lib/errors";

function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new ConfigError(key);
  return value;
}

function optional(key: string): string | undefined {
  const value = process.env[key];
  return value ? value : undefined;
}

export const isProduction = (): boolean => process.env.NODE_ENV === "production";

/** 런타임 DB 접속 정보 — DML 권한 계정 (DDL 계정 DATABASE_URL 은 Prisma CLI 전용). */
export function getDbConfig() {
  const port = Number(process.env.DB_PORT ?? "3306");
  if (!Number.isInteger(port) || port <= 0) throw new ConfigError("DB_PORT");
  return {
    host: required("DB_HOST"),
    port,
    user: required("DB_USER"),
    password: required("DB_PASSWORD"),
    database: required("DB_NAME"),
  };
}

/** JWT 서명 키. 없으면 ConfigError → 500 (fail-closed). */
export function getJwtSecret(): Uint8Array {
  const secret = required("JWT_SECRET");
  if (secret.length < 32) throw new ConfigError("JWT_SECRET(32자 이상)");
  return new TextEncoder().encode(secret);
}

/** 2FA HMAC 키 — 2FA 를 켤 때만 필요하다. */
export const getOtpSecret = (): string => required("OTP_SECRET");

export const getSiteUrl = (): string => optional("SITE_URL") ?? "http://localhost:3000";

export const getUploadDir = (): string => optional("UPLOAD_DIR") ?? "./uploads";

/** 배치 트리거 API 의 Bearer 토큰. 비교는 timingSafeEqual 로 한다. */
export const getBatchApiToken = (): string | undefined => optional("BATCH_API_TOKEN");
