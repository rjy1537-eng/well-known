// 역할 코드와 userType → 기본 역할 폴백. 모르는 값은 null (fail-closed).
// 출처: 레거시 kspia.net 관리자 (well-known/docs/03-admin.md §1, admin/include/admin_set.asp, comuser/Admin/*).
//   - 관리자 구분(TWOS_Admin_Gubun)은 Admin / Manager 가 실사용. Teacher · Center 는 PLMS 잔재라 옮기지 않는다.
//   - Admin 구분의 권한코드 99 · 95 는 전체 CP·지사 데이터를 보고 CP 를 바꿔 계정을 만들 수 있었다(admin_member.asp).
//   - Manager 구분(업체별 관리자, TWOS_CP_MANAGER_MASTER)은 자기 CP 데이터만 본다(admin_set.asp useCP=False).
//   - nonghyup 계정은 코드에 박힌 예외로 「검사회원관리」 하나만 봤다 → PIA_VIEWER 역할로 바꾼다.
// 코드는 내부 식별자이고, 화면에는 AUTH_ROLE_LABEL 의 한글 이름만 보인다.
// 이 파일은 seed 스크립트도 읽으므로 Next 전용 모듈을 import 하지 않는다.

export const AUTH_ROLE = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  CP_MANAGER: "CP_MANAGER",
  PIA_VIEWER: "PIA_VIEWER",
  MEMBER: "MEMBER",
} as const;

export type AuthRole = (typeof AUTH_ROLE)[keyof typeof AUTH_ROLE];

/** 화면 표시용 한글 역할 이름 */
export const AUTH_ROLE_LABEL: Record<AuthRole, string> = {
  SUPER_ADMIN: "최고 관리자",
  ADMIN: "운영 관리자",
  CP_MANAGER: "업체 관리자",
  PIA_VIEWER: "검사결과 조회자",
  MEMBER: "회원",
};

export function isAuthRole(value: string): value is AuthRole {
  return Object.hasOwn(AUTH_ROLE_LABEL, value);
}

/** 모르는 코드는 그대로 드러내지 않고 「알 수 없는 역할」로 표시한다. */
export function getRoleLabel(role: string): string {
  return isAuthRole(role) ? AUTH_ROLE_LABEL[role] : "알 수 없는 역할";
}

export const USER_TYPE = {
  MEMBER: "MEMBER",
  ADMIN: "ADMIN",
} as const;

export type UserTypeValue = (typeof USER_TYPE)[keyof typeof USER_TYPE];

/** user.role_code 가 비어 있을 때 쓰는 기본 역할. 모르는 userType 이면 null. */
export function getFallbackRole(userType: string): AuthRole | null {
  switch (userType) {
    case USER_TYPE.ADMIN:
      return AUTH_ROLE.ADMIN;
    case USER_TYPE.MEMBER:
      return AUTH_ROLE.MEMBER;
    default:
      return null;
  }
}

/** 토큰의 authRole 이 있으면 그것을, 없으면 userType 폴백을 쓴다. */
export function resolveRole(authRole: string | null | undefined, userType: string): string | null {
  return authRole ?? getFallbackRole(userType);
}
