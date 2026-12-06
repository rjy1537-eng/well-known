// 관리자 메뉴 코드 — 권한 매트릭스(RoleMenuPermission)의 키. DB menu 테이블과 같아야 한다.
// 출처: 레거시 kspia.net 관리자에서 실제로 쓰던 서브시스템만 옮겼다 (well-known/docs/03-admin.md §3).
//   - PIALMS: PiaPaper(문항) · PiaTest(응시·통계·해설·신뢰도) · settlement(결제·신청·임시계정)
//   - comuser 공통: Mem(통합회원) · Community/bbs(게시판·1:1 상담) · Sms · Admin(계정·권한·CP·지사·업체별 관리자) · Admin_Menu
//   - PLMS · SLMS · STLMS · CONTENT · ZeroPMS · Imsi · APP · Code · event · postscript 는 잔재라 옮기지 않는다.
// 메뉴 이름은 레거시 화면 제목(title_01)을 따랐다. 코드는 내부 식별자이고 화면에는 name 만 보인다.
// 이 파일은 seed 스크립트도 읽으므로 Next 전용 모듈을 import 하지 않는다.

export const ADMIN_MENU = {
  // 홈 (신규 — 레거시는 통합회원 관리가 첫 화면이었다)
  DASHBOARD: "DASHBOARD",
  // 회원 관리
  MEMBER: "MEMBER", // comuser/Mem/mem_list.asp
  TEMP_ACCOUNT: "TEMP_ACCOUNT", // PIALMS/settlement/pia_temp_member_master.asp (엑셀 일괄 등록)
  // 검사 관리 (PIALMS)
  PIA_QUESTION_C: "PIA_QUESTION_C", // PiaPaper/Pia_Paper_Cmaster(_Junior).asp — 인성(유아·주니어 포함)
  PIA_QUESTION_I: "PIA_QUESTION_I", // PiaPaper/Pia_Paper_iMaster.asp — 지능
  PIA_TRUST: "PIA_TRUST", // PiaTest/Pia_Trust_master.asp
  PIA_EXPLAIN: "PIA_EXPLAIN", // PiaTest/PiaTest_Explain_list.asp
  PIA_TEST: "PIA_TEST", // PiaTest/PiaTest_List.asp (+ 엑셀, 결과 리포트)
  PIA_STATS: "PIA_STATS", // PiaTest/PiaTest_stats.asp
  // 신청·결제 관리 (PIALMS/settlement)
  SETTLEMENT: "SETTLEMENT", // pia_settlement_master.asp — KSPIA 검사
  EXAM_REQUEST: "EXAM_REQUEST", // pia_exam_request_master.asp — 우리글 활용능력 시험(9991)
  CERT_REQUEST: "CERT_REQUEST", // pia_certificate_request_master.asp — 자격증(9992)
  STUDY_REQUEST: "STUDY_REQUEST", // pia_study_request_master.asp
  BOOK_SETTLEMENT: "BOOK_SETTLEMENT", // pia_mall_settlement_master.asp — 교재
  // 고객센터 (comuser/Community/bbs, Sms)
  NOTICE: "NOTICE", // 샘플 CRUD. 레거시는 게시판(뉴스) 안에 있었다
  BOARD: "BOARD", // admin_board(_category, _sub).asp
  INQUIRY: "INQUIRY", // board_one.asp
  SMS: "SMS", // Sms/Sms_Message_*.asp, message/*
  // 시스템 관리 (comuser/Admin, Admin_Menu)
  ADMIN_ACCOUNT: "ADMIN_ACCOUNT", // admin_member.asp
  ROLE_PERMISSION: "ROLE_PERMISSION", // admin_authority.asp
  MENU: "MENU", // Admin_Menu/admin_menu.asp
  CP: "CP", // cp_list.asp
  BRANCH: "BRANCH", // branch_list.asp
  CP_ADMIN: "CP_ADMIN", // manager_list.asp
} as const;

export type MenuCode = (typeof ADMIN_MENU)[keyof typeof ADMIN_MENU];

export const MENU_CODES = Object.values(ADMIN_MENU) as [MenuCode, ...MenuCode[]];

export const MENU_GROUP = {
  GRP_HOME: "GRP_HOME",
  GRP_MEMBER: "GRP_MEMBER",
  GRP_PIA: "GRP_PIA",
  GRP_SETTLE: "GRP_SETTLE",
  GRP_CS: "GRP_CS",
  GRP_SYSTEM: "GRP_SYSTEM",
} as const;

export type MenuGroupCode = (typeof MENU_GROUP)[keyof typeof MENU_GROUP];

export interface MenuGroupDefinition {
  code: MenuGroupCode;
  name: string;
  sortOrder: number;
}

export interface MenuDefinition {
  code: MenuCode;
  name: string;
  parentCode: MenuGroupCode;
  /** 구현된 화면 경로. 아직 화면이 없으면 null — 메뉴에 「준비 중」으로 보인다. */
  path: string | null;
  sortOrder: number;
}

export const MENU_GROUPS: MenuGroupDefinition[] = [
  { code: MENU_GROUP.GRP_HOME, name: "홈", sortOrder: 10 },
  { code: MENU_GROUP.GRP_MEMBER, name: "회원 관리", sortOrder: 20 },
  { code: MENU_GROUP.GRP_PIA, name: "검사 관리", sortOrder: 30 },
  { code: MENU_GROUP.GRP_SETTLE, name: "신청·결제 관리", sortOrder: 40 },
  { code: MENU_GROUP.GRP_CS, name: "고객센터", sortOrder: 50 },
  { code: MENU_GROUP.GRP_SYSTEM, name: "시스템 관리", sortOrder: 90 },
];

export const MENUS: MenuDefinition[] = [
  { code: ADMIN_MENU.DASHBOARD, name: "대시보드", parentCode: MENU_GROUP.GRP_HOME, path: "/admin", sortOrder: 10 },

  { code: ADMIN_MENU.MEMBER, name: "통합회원 관리", parentCode: MENU_GROUP.GRP_MEMBER, path: null, sortOrder: 10 },
  { code: ADMIN_MENU.TEMP_ACCOUNT, name: "임시계정 등록", parentCode: MENU_GROUP.GRP_MEMBER, path: null, sortOrder: 20 },

  { code: ADMIN_MENU.PIA_TEST, name: "검사회원 관리", parentCode: MENU_GROUP.GRP_PIA, path: null, sortOrder: 10 },
  { code: ADMIN_MENU.PIA_STATS, name: "통계 관리", parentCode: MENU_GROUP.GRP_PIA, path: null, sortOrder: 20 },
  { code: ADMIN_MENU.PIA_QUESTION_C, name: "인성검사 문항 관리", parentCode: MENU_GROUP.GRP_PIA, path: null, sortOrder: 30 },
  { code: ADMIN_MENU.PIA_QUESTION_I, name: "지능검사 문항 관리", parentCode: MENU_GROUP.GRP_PIA, path: null, sortOrder: 40 },
  { code: ADMIN_MENU.PIA_TRUST, name: "신뢰도 설정", parentCode: MENU_GROUP.GRP_PIA, path: null, sortOrder: 50 },
  { code: ADMIN_MENU.PIA_EXPLAIN, name: "검사지 해설문 관리", parentCode: MENU_GROUP.GRP_PIA, path: null, sortOrder: 60 },

  { code: ADMIN_MENU.SETTLEMENT, name: "KSPIA 신청 결제관리", parentCode: MENU_GROUP.GRP_SETTLE, path: null, sortOrder: 10 },
  { code: ADMIN_MENU.EXAM_REQUEST, name: "시험 관리", parentCode: MENU_GROUP.GRP_SETTLE, path: null, sortOrder: 20 },
  { code: ADMIN_MENU.CERT_REQUEST, name: "자격증신청 관리", parentCode: MENU_GROUP.GRP_SETTLE, path: null, sortOrder: 30 },
  { code: ADMIN_MENU.STUDY_REQUEST, name: "수강신청 관리", parentCode: MENU_GROUP.GRP_SETTLE, path: null, sortOrder: 40 },
  { code: ADMIN_MENU.BOOK_SETTLEMENT, name: "교재 신청 결제관리", parentCode: MENU_GROUP.GRP_SETTLE, path: null, sortOrder: 50 },

  { code: ADMIN_MENU.NOTICE, name: "공지사항", parentCode: MENU_GROUP.GRP_CS, path: "/admin/notices", sortOrder: 10 },
  { code: ADMIN_MENU.BOARD, name: "게시판 관리", parentCode: MENU_GROUP.GRP_CS, path: null, sortOrder: 20 },
  { code: ADMIN_MENU.INQUIRY, name: "1:1 상담 관리", parentCode: MENU_GROUP.GRP_CS, path: null, sortOrder: 30 },
  { code: ADMIN_MENU.SMS, name: "SMS 관리", parentCode: MENU_GROUP.GRP_CS, path: null, sortOrder: 40 },

  { code: ADMIN_MENU.ADMIN_ACCOUNT, name: "관리자 계정 관리", parentCode: MENU_GROUP.GRP_SYSTEM, path: null, sortOrder: 10 },
  { code: ADMIN_MENU.ROLE_PERMISSION, name: "관리자 권한 관리", parentCode: MENU_GROUP.GRP_SYSTEM, path: null, sortOrder: 20 },
  { code: ADMIN_MENU.MENU, name: "관리자 메뉴 관리", parentCode: MENU_GROUP.GRP_SYSTEM, path: null, sortOrder: 30 },
  { code: ADMIN_MENU.CP, name: "CP(제휴사) 관리", parentCode: MENU_GROUP.GRP_SYSTEM, path: null, sortOrder: 40 },
  { code: ADMIN_MENU.BRANCH, name: "지사/지국 관리", parentCode: MENU_GROUP.GRP_SYSTEM, path: null, sortOrder: 50 },
  { code: ADMIN_MENU.CP_ADMIN, name: "업체별 관리자 관리", parentCode: MENU_GROUP.GRP_SYSTEM, path: null, sortOrder: 60 },
];
