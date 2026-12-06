import { PageHeader } from "@/components/common/page-header";
import { resolveMenuPermission } from "@/lib/auth";
import { getRoleLabel } from "@/lib/auth-role";
import { ADMIN_MENU } from "@/lib/menu-codes";
import { prisma } from "@/lib/prisma";
import { requirePageMenuPermission } from "@/lib/rbac-guard";

export default async function AdminDashboardPage() {
  const user = await requirePageMenuPermission(ADMIN_MENU.DASHBOARD, "read");
  // 카드마다 해당 메뉴의 read 권한을 따로 확인한다 — 대시보드 권한만으로 다른 메뉴의 수치를 보이지 않는다.
  const [memberPermission, noticePermission] = await Promise.all([
    resolveMenuPermission(user.role, ADMIN_MENU.MEMBER),
    resolveMenuPermission(user.role, ADMIN_MENU.NOTICE),
  ]);
  // 읽기 전용 데이터는 Server Component 에서 Prisma 로 직접 조회한다.
  const [userCount, noticeCount] = await Promise.all([
    memberPermission.canRead ? prisma.user.count() : null,
    noticePermission.canRead ? prisma.notice.count() : null,
  ]);
  const stats = [
    { label: "계정", value: userCount },
    { label: "공지사항", value: noticeCount },
  ].filter((stat): stat is { label: string; value: number } => stat.value !== null);

  return (
    <>
      <PageHeader title="대시보드" description={`${user.name}님 (${getRoleLabel(user.role)})`} />
      {stats.length > 0 ? (
        <dl className="grid grid-cols-2 gap-4 sm:max-w-md">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded border border-line bg-surface p-4">
              <dt className="text-xs text-muted">{stat.label}</dt>
              <dd className="mt-1 text-2xl font-semibold text-foreground">{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </>
  );
}
