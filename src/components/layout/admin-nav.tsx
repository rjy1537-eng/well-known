import Link from "next/link";

import type { AdminNavGroup } from "@/lib/rbac-guard";

/** 관리자 좌측 메뉴. 읽기 권한이 있는 메뉴만 받는다. 화면이 아직 없는 메뉴는 「준비 중」. */
export function AdminNav({ groups }: { groups: AdminNavGroup[] }) {
  return (
    <nav aria-label="관리자 메뉴" className="flex flex-col gap-5 text-sm">
      {groups.map((group) => (
        <div key={group.code}>
          <p className="mb-1 text-xs font-semibold text-muted">{group.name}</p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <li key={item.code}>
                {item.path ? (
                  <Link href={item.path} className="block rounded px-2 py-1.5 text-foreground hover:bg-brand-soft">
                    {item.name}
                  </Link>
                ) : (
                  <span className="flex items-center justify-between px-2 py-1.5 text-muted">
                    {item.name}
                    <span className="text-[11px]">준비 중</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
