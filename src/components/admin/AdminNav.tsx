"use client";

import { DashboardSquare01Icon, File02Icon, InboxIcon, News01Icon, ShieldUserIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Count, Icon } from "@/components/admin/ui";
import { cn } from "@/lib/cn";

export type NavCounts = { applications: number; messages: number };

const items = [
  { href: "/admin", label: "Overview", icon: DashboardSquare01Icon },
  { href: "/admin/applications", label: "Applications", icon: File02Icon, count: "applications" as const },
  { href: "/admin/members", label: "Members", icon: UserGroupIcon },
  { href: "/admin/messages", label: "Messages", icon: InboxIcon, count: "messages" as const },
  { href: "/admin/blog", label: "Blog", icon: News01Icon },
  { href: "/admin/access", label: "Board access", icon: ShieldUserIcon },
];

/** Highlights the current section. Reads the URL, so render it inside <Suspense> with AdminNavFallback. */
export function AdminNav({ counts }: { counts?: NavCounts | null }) {
  return <NavLinks pathname={usePathname()} counts={counts} />;
}

/** Same links without the active marker or counts, for the Suspense fallback. */
export function AdminNavFallback() {
  return <NavLinks pathname="" />;
}

function NavLinks({ pathname, counts }: { pathname: string; counts?: NavCounts | null }) {
  return (
    <nav aria-label="Admin" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0">
      {items.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const count = item.count && counts ? counts[item.count] : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors lg:px-2.5",
              active ? "bg-ink/[0.06] font-medium text-ink" : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink",
            )}
          >
            <Icon icon={item.icon} size={17} className={active ? "text-boost" : "text-ink-muted"} />
            <span className="flex-1">{item.label}</span>
            {count > 0 && (
              <span className="ml-1 lg:ml-0">
                <Count tone="accent">{count}</Count>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
