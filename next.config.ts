import type { NextConfig } from "next";

// 개발 서버에 접근을 허용할 외부 origin (콤마 구분). config.ts 를 쓰지 않는 이유:
// next.config 는 빌드 도구가 먼저 읽는 파일이라 src/ 모듈을 import 하지 않는다.
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  reactCompiler: true,
  output: "standalone",
  // 네이티브 드라이버·Node 전용 패키지는 번들하지 않고 런타임 require 로 둔다.
  serverExternalPackages: ["mariadb", "@prisma/client", "@prisma/adapter-mariadb"],
  allowedDevOrigins,
};

export default nextConfig;
