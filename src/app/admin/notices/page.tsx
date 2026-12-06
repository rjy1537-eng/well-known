import { PageHeader } from "@/components/common/page-header";
import { NoticeManager } from "@/components/notice/notice-manager";
import { resolveMenuPermission } from "@/lib/auth";
import { ADMIN_MENU } from "@/lib/menu-codes";
import { requirePageMenuPermission } from "@/lib/rbac-guard";

// 샘플 CRUD 화면. 인터랙션이 있어 목록은 TanStack Query + Route Handler 로 가져온다.
export default async function AdminNoticesPage() {
  const user = await requirePageMenuPermission(ADMIN_MENU.NOTICE, "read");
  const permission = await resolveMenuPermission(user.role, ADMIN_MENU.NOTICE);

  return (
    <>
      <PageHeader title="공지사항" description="사용자 사이트 고객센터에 노출되는 공지를 관리합니다." />
      <NoticeManager canCreate={permission.canCreate} canUpdate={permission.canUpdate} canDelete={permission.canDelete} />
    </>
  );
}
