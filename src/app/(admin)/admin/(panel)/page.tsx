import { File02Icon, InboxIcon, UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  AdminHeader,
  Avatar,
  Card,
  CardHeader,
  CardLink,
  Empty,
  Icon,
  List,
  Skeleton,
  Status,
  buttonClass,
  formatDate,
  formatRelative,
  type IconSvgElement,
} from "@/components/admin/ui";
import { applicationKinds } from "@/content/applications";
import { getOverview, listRounds } from "@/lib/admin/data";
import { roundState } from "@/lib/applications";
import { env, hasEmail } from "@/lib/env";
import { formatShortDate } from "@/lib/helsinki-time";

export const metadata: Metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  return (
    <>
      <AdminHeader title="Overview" intro="What's new since you last looked, and the rounds that are running." />
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <Card key={i} className="h-[7.5rem] animate-pulse" />
              ))}
            </div>
            <Skeleton rows={3} />
          </div>
        }
      >
        <Overview />
      </Suspense>
    </>
  );
}

function Stat({ label, value, hint, href, icon, highlight }: { label: string; value: number; hint: string; href: string; icon: IconSvgElement; highlight?: boolean }) {
  return (
    <Link href={href} className="group">
      <Card className="h-full p-4 transition-colors group-hover:border-ink/20 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-ink-muted">{label}</span>
          <span className={highlight ? "text-boost" : "text-ink-muted"}>
            <Icon icon={icon} size={17} />
          </span>
        </div>
        <p className="heading mt-3 text-3xl leading-none text-ink tabular-nums">{value}</p>
        <p className={highlight ? "mt-2 text-xs font-medium text-boost" : "mt-2 text-xs text-ink-muted"}>{hint}</p>
      </Card>
    </Link>
  );
}

/** Lists settings that are still missing on this deployment (see .env.example). Hidden once everything is set. */
function SetupNotice() {
  const missing = [
    !hasEmail() && "RESEND_API_KEY is not set, so no emails are sent: no confirmations to people who join or apply, no notes to the board.",
    hasEmail() && !env.notifyEmail && "NOTIFY_EMAIL is not set, so the board isn't told about new members, messages or applications.",
    process.env.VERCEL_ENV === "production" && !env.cronSecret && "CRON_SECRET is not set, so the daily clean-up and the weekly member backup don't run.",
  ].filter(Boolean);
  if (!missing.length) return null;
  return (
    <Card className="border-warn/30 bg-warn-soft/60 px-5 py-4">
      <p className="text-sm font-medium text-ink">Setup isn&apos;t finished</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[13px] text-ink-soft">
        {missing.map((m) => (
          <li key={String(m)}>{m}</li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-muted">Add the values in Vercel under Settings → Environment Variables, then redeploy. See the README.</p>
    </Card>
  );
}

async function Overview() {
  await connection();
  const [o, rounds] = await Promise.all([getOverview(), listRounds()]);
  const live = rounds.filter((r) => r.is_published && roundState(r) !== "closed");

  return (
    <div className="space-y-6">
      <SetupNotice />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Applications"
          value={o.newApplications}
          hint={o.newApplications ? "Waiting for review" : "All reviewed"}
          href="/admin/applications"
          icon={File02Icon}
          highlight={o.newApplications > 0}
        />
        <Stat
          label="Messages"
          value={o.newMessages}
          hint={o.newMessages ? "Waiting for a reply" : "Inbox clear"}
          href="/admin/messages"
          icon={InboxIcon}
          highlight={o.newMessages > 0}
        />
        <Stat label="Members" value={o.activeMembers} hint="Active in the register" href="/admin/members" icon={UserGroupIcon} />
        <Stat label="New members" value={o.joinedLast30Days} hint="Joined in the last 30 days" href="/admin/members" icon={UserAdd01Icon} />
      </div>

      <Card as="section">
        <CardHeader title="Running rounds" description="Published rounds that are open or about to open." action={<CardLink href="/admin/applications">All rounds</CardLink>} />
        {live.length ? (
          <List>
            {live.map((r) => {
              const state = roundState(r);
              return (
                <li key={r.id}>
                  <Link
                    href={`/admin/applications/${r.id}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 transition-colors hover:bg-canvas/60 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-6"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{r.title}</span>
                      <span className="block text-xs text-ink-muted">{applicationKinds[r.kind].label}</span>
                    </span>
                    <span className="order-3 text-[13px] text-ink-soft tabular-nums sm:order-none">
                      {r.application_count} applied
                      {r.new_count > 0 && <span className="text-boost"> · {r.new_count} new</span>}
                    </span>
                    <Status tone={state === "open" ? "good" : "neutral"} className="justify-self-end">
                      {state === "open" ? (r.closes_at ? `Open until ${formatShortDate(r.closes_at)}` : "Always open") : `Opens ${formatShortDate(r.opens_at)}`}
                    </Status>
                  </Link>
                </li>
              );
            })}
          </List>
        ) : (
          <Empty icon={File02Icon} title="No rounds are running">
            <Link href="/admin/applications" className={buttonClass("secondary", "sm") + " mt-3"}>
              Open a round
            </Link>
          </Empty>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card as="section">
          <CardHeader title="Latest messages" action={<CardLink href="/admin/messages?status=all">Inbox</CardLink>} />
          {o.latestMessages.length ? (
            <List>
              {o.latestMessages.map((m) => (
                <li key={m.id}>
                  <Link href={m.status === "new" ? "/admin/messages" : "/admin/messages?status=all"} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-canvas/60">
                    <Avatar name={m.name} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-ink">{m.name}</span>
                        {m.status === "new" && <span aria-label="New" className="size-1.5 shrink-0 rounded-full bg-boost" />}
                      </span>
                      <span className="block truncate text-xs text-ink-muted">{m.topic}</span>
                    </span>
                    <span className="shrink-0 text-xs text-ink-muted">{formatRelative(m.created_at)}</span>
                  </Link>
                </li>
              ))}
            </List>
          ) : (
            <Empty icon={InboxIcon}>No messages yet.</Empty>
          )}
        </Card>

        <Card as="section">
          <CardHeader title="Newest members" action={<CardLink href="/admin/members">Register</CardLink>} />
          {o.latestMembers.length ? (
            <List>
              {o.latestMembers.map((m) => (
                <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={m.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{m.name}</span>
                    <span className="block truncate text-xs text-ink-muted">{m.school}</span>
                  </span>
                  <span className="shrink-0 text-xs text-ink-muted">{formatDate(m.joined_at)}</span>
                </li>
              ))}
            </List>
          ) : (
            <Empty icon={UserGroupIcon}>No members yet.</Empty>
          )}
        </Card>
      </div>
    </div>
  );
}
