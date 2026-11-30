import { Delete02Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AddAdminForm } from "@/components/admin/AddAdminForm";
import { SubmitButton } from "@/components/admin/FormButtons";
import { AdminHeader, Avatar, Card, CardHeader, Count, Icon, List, Skeleton, formatDate } from "@/components/admin/ui";
import { removeAdmin } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { listAdmins } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Board access" };

export default function AccessPage() {
  return (
    <>
      <AdminHeader title="Board access" intro="Who can sign in to the admin. When the board changes, add the new board and remove the old one." />
      <Suspense fallback={<Skeleton rows={4} />}>
        <Access />
      </Suspense>
    </>
  );
}

async function Access() {
  const [me, admins] = await Promise.all([requireAdmin(), listAdmins()]);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <Card as="section">
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              People with access <Count>{admins.length}</Count>
            </span>
          }
        />
        <List>
          {admins.map((a) => (
            <li key={a.email} className="flex items-center gap-3 px-5 py-3">
              <Avatar name={a.name ?? a.email} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-ink">{a.name ?? a.email}</span>
                  {a.email === me.email && <span className="rounded-md bg-ink/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">You</span>}
                </span>
                <span className="block truncate text-xs text-ink-muted">
                  {a.name ? `${a.email} · ` : ""}added {formatDate(a.added_at)}
                </span>
              </span>
              {a.email !== me.email && (
                <form action={removeAdmin}>
                  <input type="hidden" name="email" value={a.email} />
                  <SubmitButton
                    variant="ghost"
                    size="icon"
                    label={`Remove access for ${a.email}`}
                    confirm={`Remove admin access for ${a.email}?`}
                    className="text-ink-muted hover:bg-boost-soft hover:text-boost"
                  >
                    <Icon icon={Delete02Icon} />
                  </SubmitButton>
                </form>
              )}
            </li>
          ))}
        </List>
      </Card>

      <Card as="section">
        <CardHeader title="Give someone access" description="They sign in with this email. No password or invite needed." />
        <div className="px-5 py-5">
          <AddAdminForm />
        </div>
      </Card>
    </div>
  );
}
