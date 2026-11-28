import { ArrowUpRight01Icon, Logout01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavFallback } from "@/components/admin/AdminNav";
import { SubmitButton } from "@/components/admin/FormButtons";
import { Avatar, Icon } from "@/components/admin/ui";
import { BoostLogo } from "@/components/brand/BoostLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { signOut } from "@/lib/admin/actions";
import { getAdmin } from "@/lib/admin/auth";
import { getNavCounts } from "@/lib/admin/data";

const toggleClass = "size-8 rounded-lg border-0 bg-transparent text-ink-muted hover:bg-ink/[0.05] hover:text-ink";

/** Admin shell: a sidebar on large screens, a top bar with scrolling tabs on small ones. Each page checks access itself. */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="sticky top-0 z-20 border-b border-line bg-panel/95 px-4 pt-3 pb-2 backdrop-blur lg:flex lg:h-svh lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0 lg:bg-panel lg:px-3 lg:py-5">
        <div className="flex items-center justify-between gap-4 lg:px-2.5">
          <Link href="/admin" className="flex items-center gap-2.5" aria-label="Admin overview">
            <BoostLogo className="h-[1.15rem] text-boost" />
            <span className="rounded-md bg-ink/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">Admin</span>
          </Link>
          <div className="flex items-center gap-1 lg:hidden">
            <ThemeToggle className={toggleClass} />
            <form action={signOut}>
              <SubmitButton variant="ghost" size="icon" label="Sign out">
                <Icon icon={Logout01Icon} />
              </SubmitButton>
            </form>
          </div>
        </div>

        <div className="mt-3 lg:mt-8">
          <Suspense fallback={<AdminNavFallback />}>
            <NavWithCounts />
          </Suspense>
        </div>

        <div className="hidden lg:mt-auto lg:block">
          <Link
            href="/"
            target="_blank"
            className="mb-3 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-ink-soft transition-colors hover:bg-ink/[0.04] hover:text-ink"
          >
            <Icon icon={ArrowUpRight01Icon} size={17} className="text-ink-muted" />
            View website
          </Link>
          <div className="border-t border-line pt-3">
            <Suspense fallback={<div className="h-11" />}>
              <SignedInAs />
            </Suspense>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-7 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

async function NavWithCounts() {
  return <AdminNav counts={await getNavCounts()} />;
}

async function SignedInAs() {
  const admin = await getAdmin();
  if (!admin) return null;
  const name = admin.name ?? admin.email;
  return (
    <div className="flex items-center gap-2.5 px-1">
      <Avatar name={name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink" title={name}>
          {name}
        </p>
        <p className="truncate text-xs text-ink-muted" title={admin.email}>
          {admin.email}
        </p>
      </div>
      <ThemeToggle className={toggleClass} />
      <form action={signOut}>
        <SubmitButton variant="ghost" size="icon" label="Sign out" className="text-ink-muted">
          <Icon icon={Logout01Icon} />
        </SubmitButton>
      </form>
    </div>
  );
}
