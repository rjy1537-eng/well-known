// OpenAPI 3.1 스펙. Route Handler 를 추가·변경하면 여기도 고친다 (.claude/rules/api.md).
// /api-docs (Scalar UI) 와 /api/openapi 가 이 객체를 쓴다. 운영에서는 둘 다 노출하지 않는다.

const errorResponse = (description: string) => ({
  description,
  content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
});

const noticeIdParam = { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } };

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "KSPIA 검사 API",
    version: "0.1.0",
    description: "KSPIA 검사 서비스 재구축. 인증은 httpOnly 쿠키(wk_session)의 JWT, 권한은 역할×메뉴 매트릭스.",
  },
  servers: [{ url: "/" }],
  components: {
    securitySchemes: { session: { type: "apiKey", in: "cookie", name: "wk_session" } },
    schemas: {
      Error: {
        type: "object",
        required: ["error"],
        properties: { error: { type: "string" }, issues: { type: "array", items: { type: "object" } } },
      },
      CurrentUser: {
        type: "object",
        required: ["userId", "loginId", "name", "userType", "role"],
        properties: {
          userId: { type: "integer" },
          loginId: { type: "string" },
          name: { type: "string" },
          userType: { type: "string", enum: ["MEMBER", "ADMIN"] },
          role: { type: "string" },
        },
      },
      Notice: {
        type: "object",
        required: ["id", "title", "content", "isPinned", "isPublished", "createdAt", "updatedAt"],
        properties: {
          id: { type: "integer" },
          title: { type: "string" },
          content: { type: "string" },
          isPinned: { type: "boolean" },
          isPublished: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      NoticeInput: {
        type: "object",
        required: ["title", "content"],
        properties: {
          title: { type: "string", maxLength: 200 },
          content: { type: "string", maxLength: 20000 },
          isPinned: { type: "boolean", default: false },
          isPublished: { type: "boolean", default: true },
        },
      },
    },
  },
  security: [{ session: [] }],
  paths: {
    "/api/auth/login": {
      post: {
        tags: ["인증"],
        summary: "로그인",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["loginId", "password"],
                properties: { loginId: { type: "string" }, password: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": { description: "성공 — 세션 쿠키 발급", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/CurrentUser" } } } } } },
          "400": errorResponse("입력 오류"),
          "401": errorResponse("아이디 또는 비밀번호 불일치"),
        },
      },
    },
    "/api/auth/logout": {
      post: { tags: ["인증"], summary: "로그아웃", security: [], responses: { "200": { description: "세션 쿠키 삭제" } } },
    },
    "/api/auth/me": {
      get: {
        tags: ["인증"],
        summary: "현재 사용자",
        responses: {
          "200": { description: "성공", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/CurrentUser" } } } } } },
          "401": errorResponse("미인증"),
        },
      },
    },
    "/api/auth/2fa/verify": {
      post: { tags: ["인증"], summary: "2단계 인증 확인 (미구현)", responses: { "501": errorResponse("미구현") } },
    },
    "/api/health": {
      get: { tags: ["시스템"], summary: "헬스체크", security: [], responses: { "200": { description: "정상" }, "503": errorResponse("DB 연결 실패") } },
    },
    "/api/notices": {
      get: {
        tags: ["공지사항"],
        summary: "공지 목록 (메뉴 NOTICE · read)",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "pageSize", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
        ],
        responses: {
          "200": {
            description: "성공",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        items: { type: "array", items: { $ref: "#/components/schemas/Notice" } },
                        total: { type: "integer" },
                        page: { type: "integer" },
                        pageSize: { type: "integer" },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": errorResponse("미인증"),
          "403": errorResponse("권한 없음"),
        },
      },
      post: {
        tags: ["공지사항"],
        summary: "공지 등록 (메뉴 NOTICE · create)",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/NoticeInput" } } } },
        responses: {
          "201": { description: "등록됨", content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Notice" } } } } } },
          "400": errorResponse("입력 오류"),
          "401": errorResponse("미인증"),
          "403": errorResponse("권한 없음"),
        },
      },
    },
    "/api/notices/{id}": {
      get: {
        tags: ["공지사항"],
        summary: "공지 상세 (메뉴 NOTICE · read)",
        parameters: [noticeIdParam],
        responses: { "200": { description: "성공" }, "404": errorResponse("없음") },
      },
      patch: {
        tags: ["공지사항"],
        summary: "공지 수정 (메뉴 NOTICE · update)",
        parameters: [noticeIdParam],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/NoticeInput" } } } },
        responses: { "200": { description: "수정됨" }, "400": errorResponse("입력 오류"), "404": errorResponse("없음") },
      },
      delete: {
        tags: ["공지사항"],
        summary: "공지 삭제 (메뉴 NOTICE · delete)",
        parameters: [noticeIdParam],
        responses: { "200": { description: "삭제됨" }, "404": errorResponse("없음") },
      },
    },
  },
} as const;
