import { redirect } from "next/navigation";

import { AdminNav } from "@/components/layout/admin-nav";
import { getReadableAdminMenus } from "@/lib/rbac-guard";
import { getSessionUser } from "@/lib/session";

// 관리자 영역 1차 가드: 로그인 + 읽을 수 있는 관리자 메뉴가 하나 이상.
// 각 page.tsx 와 API 가 메뉴별로 다시 검사한다 (guard G1, G2).
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");

  const groups = await getReadableAdminMenus(user.role);
  if (groups.length === 0) redirect("/forbidden");

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 px-4 py-8">
      <aside className="w-48 shrink-0">
        <AdminNav groups={groups} />
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
