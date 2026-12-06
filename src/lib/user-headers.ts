// proxy → Route Handler 로 사용자 정보를 넘기는 신뢰 헤더 이름.
// proxy 와 lib/auth.ts 가 함께 쓴다 (proxy 번들에 Prisma 가 끌려오지 않게 따로 둔다).
export const USER_HEADER = {
  ID: "x-user-id",
  LOGIN_ID: "x-user-login-id",
  NAME: "x-user-name",
  TYPE: "x-user-type",
  ROLE: "x-user-role",
} as const;

export const USER_HEADER_NAMES: readonly string[] = Object.values(USER_HEADER);
