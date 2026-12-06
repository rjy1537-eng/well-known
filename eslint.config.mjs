import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // 코딩 컨벤션: any 금지 (unknown + 타입 가드), 타입은 import type
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      // 코딩 컨벤션: import 는 @/ 별칭만, ../ 금지 (guard G6 도 확인한다)
      // zod 는 한국어 로케일을 설정한 @/lib/zod 에서 가져온다 (타입 import 는 허용)
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ group: ["../*"], message: "@/ 별칭을 쓴다." }],
          paths: [{ name: "zod", message: "@/lib/zod 의 z 를 쓴다 (한국어 오류 메시지).", allowTypeImports: true }],
        },
      ],
    },
  },
  {
    // zod 로케일을 설정하는 유일한 진입점
    files: ["src/lib/zod.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: ["../*"], message: "@/ 별칭을 쓴다." }] }],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/generated/**",
    "graphify-out/**",
    ".agents/**",
  ]),
]);

export default eslintConfig;
