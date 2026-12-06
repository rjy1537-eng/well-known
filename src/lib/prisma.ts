// Prisma 클라이언트 지연 싱글톤. new PrismaClient 는 이 파일에만 있다 (guard G4).
// - 모듈 로드 시가 아니라 첫 접근 때 만든다: next build 가 DB env 없이도 통과한다.
// - 개발 모드는 globalThis 에 캐시해 HMR 때 커넥션이 새지 않게 한다.
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import { PrismaClient } from "@/generated/prisma/client";
import { getDbConfig } from "@/lib/config";

const globalForPrisma = globalThis as unknown as { __wkPrisma?: PrismaClient };

let productionClient: PrismaClient | undefined;

function createClient(): PrismaClient {
  const db = getDbConfig();
  const adapter = new PrismaMariaDb({
    host: db.host,
    port: db.port,
    user: db.user,
    password: db.password,
    database: db.database,
    connectionLimit: 10,
    queryTimeout: 30_000,
  });
  return new PrismaClient({ adapter });
}

function getClient(): PrismaClient {
  if (process.env.NODE_ENV === "production") {
    productionClient ??= createClient();
    return productionClient;
  }
  globalForPrisma.__wkPrisma ??= createClient();
  return globalForPrisma.__wkPrisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getClient();
    const value: unknown = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
