// Zod 진입점. 검증 오류 메시지를 한국어로 내기 위해 로케일을 한 번 설정하고 z 를 다시 내보낸다.
// 스키마는 "zod" 대신 여기서 z 를 가져온다 (ESLint no-restricted-imports 가 강제한다. 타입 import 는 허용).
import { z } from "zod";

z.config(z.locales.ko());

export { z };
