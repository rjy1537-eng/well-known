// 서버 공통 에러 타입. Route Handler 는 최상위 catch 에서 toErrorResponse 로 응답을 만든다.

/** 필수 환경변수가 없을 때. 운영 설정 실수이므로 500 으로 응답한다. */
export class ConfigError extends Error {
  constructor(public readonly key: string) {
    super(`환경변수 ${key} 가 설정되지 않았습니다.`);
    this.name = "ConfigError";
  }
}

/** 의도적으로 상태 코드를 지정해 던지는 에러. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}
