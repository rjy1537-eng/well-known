import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma CLI 전용 설정. DATABASE_URL 은 DDL 권한 계정이다 (런타임은 DB_* DML 계정).
// generate 는 DB 접속이 필요 없으므로 DATABASE_URL 이 없어도 통과해야 한다 (Docker 빌드 단계).
// migrate·db 명령은 DATABASE_URL 이 없으면 Prisma 가 datasource 누락으로 멈춘다.
const databaseUrl = process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx scripts/seed.ts",
  },
  ...(databaseUrl ? { datasource: { url: databaseUrl } } : {}),
});
