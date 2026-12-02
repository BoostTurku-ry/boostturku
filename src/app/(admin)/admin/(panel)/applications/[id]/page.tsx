import { Delete02Icon, Download04Icon, File02Icon, LinkSquare02Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SubmitButton } from "@/components/admin/FormButtons";
import { RoundSettingsForm } from "@/components/admin/RoundSettingsForm";
import { StatusPicker } from "@/components/admin/StatusPicker";
import {
  AdminHeader,
  Avatar,
  Card,
  Empty,
  Icon,
  PageTabs,
  Skeleton,
  Status,
  Tabs,
  applicationTone,
  buttonClass,
  formatDateTime,
  formatRelative,
  textareaClass,
} from "@/components/admin/ui";
import { applicationKinds, applicationStatuses, statusLabels, type ApplicationStatus } from "@/content/applications";
import { deleteApplication, deleteRound, saveApplicationNotes, setApplicationPublic } from "@/lib/admin/actions";
import { getAdminRound, listApplications, type Application } from "@/lib/admin/data";
import { roundState } from "@/lib/applications";
import { formatShortDate, toHelsinkiInput } from "@/lib/helsinki-time";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Application round" };

type Props = PageProps<"/admin/applications/[id]">;
type Round = NonNullable<Awaited<ReturnType<typeof getAdminRound>>>;

export default function RoundPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<Skeleton rows={8} />}>
      <RoundView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function RoundView({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const round = await getAdminRound(id);
  if (!round) notFound();

  const tab = one(sp.tab) === "settings" ? "settings" : "applications";
  const rawStatus = one(sp.status);
  const filter = applicationStatuses.includes(rawStatus as ApplicationStatus) ? (rawStatus as ApplicationStatus) : undefined;
  const all = await listApplications(round.id);
  const state = roundState(round);
  const base = `/admin/applications/${round.id}`;

  const stateLabel = !round.is_published ? (
    <Status tone="muted">Draft</Status>
  ) : state === "open" ? (
    <Status tone="good">Open</Status>
  ) : state === "upcoming" ? (
    <Status tone="info">Scheduled</Status>
  ) : (
    <Status tone="neutral">Closed</Status>
  );

  return (
    <>
      <AdminHeader
        back={{ href: "/admin/applications", label: "Applications" }}
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {round.title} <span className="font-sans text-base">{stateLabel}</span>
          </span>
        }
        intro={
          <>
            {applicationKinds[round.kind].label} · {formatShortDate(round.opens_at)} – {round.closes_at ? formatShortDate(round.closes_at) : "no closing date"}
          </>
        }
        action={
          <>
            <a href={`/apply/${round.kind}`} target="_blank" rel="noreferrer" className={buttonClass("secondary")}>
              <Icon icon={LinkSquare02Icon} />
              Public form
            </a>
            <a href={`${base}/export`} className={buttonClass("secondary")}>
              <Icon icon={Download04Icon} />
              Export CSV
            </a>
          </>
        }
      />

      <PageTabs
        current={tab}
        items={[
          { key: "applications", label: "Applications", href: base, count: all.length },
          { key: "settings", label: "Settings", href: `${base}?tab=settings` },
        ]}
      />

      {tab === "settings" ? (
        <div className="space-y-6">
          <RoundSettingsForm
            key={JSON.stringify(round.questions) + round.title}
            round={round}
            opensLocal={toHelsinkiInput(round.opens_at)}
            closesLocal={round.closes_at ? toHelsinkiInput(round.closes_at) : ""}
          />
          <Card as="section" className="border-boost/25">
            <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-ink">Delete this round</h2>
                <p className="mt-0.5 text-[13px] text-ink-muted">
                  Removes the round and all {all.length} {all.length === 1 ? "application" : "applications"} in it. This can&apos;t be undone.
                </p>
              </div>
              <form action={deleteRound}>
                <input type="hidden" name="id" value={round.id} />
                <SubmitButton variant="danger" size="md" confirm={`Delete "${round.title}" and all its applications permanently?`} className="border border-boost/30">
                  <Icon icon={Delete02Icon} />
                  Delete round
                </SubmitButton>
              </form>
            </div>
          </Card>
        </div>
      ) : (
        <Review round={round} all={all} filter={filter} selectedId={one(sp.app)} base={base} />
      )}
    </>
  );
}

function Review({ round, all, filter, selectedId, base }: { round: Round; all: Application[]; filter?: ApplicationStatus; selectedId?: string; base: string }) {
  const shown = filter ? all.filter((a) => a.status === filter) : all;
  const selected = shown.find((a) => a.id === selectedId) ?? shown[0];
  const href = (params: { status?: string; app?: string }) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
    return q ? `${base}?${q}` : base;
  };

  if (!all.length)
    return (
      <Card>
        <Empty icon={File02Icon} title="No applications yet">
          {round.is_published ? "Applications appear here as soon as people apply." : "This round is a draft. Publish it in Settings to start accepting applications."}
        </Empty>
      </Card>
    );

  return (
    <div className="space-y-4">
      <Tabs
        current={filter ?? "all"}
        items={[
          { key: "all", label: "All", href: base, count: all.length },
          ...applicationStatuses.map((s) => ({ key: s, label: statusLabels[s], href: href({ status: s }), count: all.filter((a) => a.status === s).length })),
        ]}
      />

      {shown.length ? (
        <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <Card className="overflow-hidden lg:sticky lg:top-6">
            <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto">
              {shown.map((a) => {
                const active = a.id === selected?.id;
                return (
                  <li key={a.id}>
                    <Link
                      href={href({ status: filter, app: a.id })}
                      scroll={false}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "relative flex items-center gap-3 px-4 py-3 transition-colors",
                        active ? "bg-canvas" : "hover:bg-canvas/60",
                      )}
                    >
                      {active && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-boost" />}
                      <Avatar name={a.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{a.name}</span>
                        <span className="block truncate text-xs text-ink-muted">{formatRelative(a.created_at)}</span>
                      </span>
                      <Status tone={applicationTone[a.status]} className="h-5 px-2 text-[11px]">
                        {statusLabels[a.status]}
                      </Status>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          {selected && <ApplicationDetail key={selected.id} round={round} a={selected} />}
        </div>
      ) : (
        <Card>
          <Empty title={`No ${statusLabels[filter!].toLowerCase()} applications`}>
            <Link href={base} className="text-ink underline underline-offset-4">
              Show all
            </Link>
          </Empty>
        </Card>
      )}
    </div>
  );
}

function ApplicationDetail({ round, a }: { round: Round; a: Application }) {
  const removed = Object.keys(a.answers).filter((k) => !round.questions.some((q) => q.id === k));
  return (
    <Card as="section" className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4">
        <Avatar name={a.name} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="heading truncate text-lg leading-tight text-ink">{a.name}</h2>
          <p className="truncate text-[13px] text-ink-muted">
            {a.email} · Applied {formatDateTime(a.created_at)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <a href={`mailto:${a.email}?subject=${encodeURIComponent(round.title)}`} className={buttonClass("secondary", "sm")}>
            <Icon icon={Mail01Icon} />
            Email
          </a>
          <form action={deleteApplication}>
            <input type="hidden" name="id" value={a.id} />
            <SubmitButton variant="ghost" size="icon" label="Delete application" confirm={`Delete ${a.name}'s application permanently?`} className="hover:bg-boost-soft hover:text-boost">
              <Icon icon={Delete02Icon} />
            </SubmitButton>
          </form>
        </div>
      </div>

      <div className="border-b border-line bg-canvas/40 px-5 py-3">
        <StatusPicker id={a.id} status={a.status} />
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_17rem]">
        <dl className="space-y-5 px-5 py-5">
          {round.questions.map((q) => {
            const value = a.answers[q.id];
            const long = typeof value === "string" && value.length > 120;
            return (
              <div key={q.id}>
                <dt className="text-[13px] text-ink-muted">{q.label}</dt>
                <dd className={cn("mt-1 text-sm whitespace-pre-line text-ink", long && "leading-relaxed")}>
                  {value === true ? "Yes" : value === false ? "No" : value ? (
                    q.type === "url" ? (
                      <a href={String(value)} target="_blank" rel="noreferrer" className="break-all text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                        {String(value)}
                      </a>
                    ) : (
                      String(value)
                    )
                  ) : (
                    <span className="text-ink-muted">Not answered</span>
                  )}
                </dd>
              </div>
            );
          })}
          {removed.map((k) => (
            <div key={k}>
              <dt className="text-[13px] text-ink-muted">
                {k} <span className="text-xs">(question since removed)</span>
              </dt>
              <dd className="mt-1 text-sm whitespace-pre-line text-ink">{String(a.answers[k])}</dd>
            </div>
          ))}
        </dl>

        <aside className="space-y-5 border-t border-line px-5 py-5 xl:border-t-0 xl:border-l">
          <form action={saveApplicationNotes}>
            <input type="hidden" name="id" value={a.id} />
            <label className="block">
              <span className="text-[13px] font-medium text-ink">Board notes</span>
              <span className="block text-xs text-ink-muted">Only the board sees these.</span>
              <textarea name="notes" rows={5} defaultValue={a.board_notes ?? ""} placeholder="Impressions, interview notes…" className={cn(textareaClass, "mt-2")} />
            </label>
            <SubmitButton className="mt-2">Save notes</SubmitButton>
          </form>

          {round.kind === "chair" && (
            <div className="border-t border-line pt-5">
              <p className="text-[13px] font-medium text-ink">Candidates page</p>
              {a.publish_consent ? (
                <form action={setApplicationPublic} className="mt-2">
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="public" value={a.is_public ? "0" : "1"} />
                  <p className="mb-2 text-xs text-ink-muted">{a.is_public ? "Shown publicly." : "Agreed to be published. Not shown yet."}</p>
                  <SubmitButton>{a.is_public ? "Hide from page" : "Show on page"}</SubmitButton>
                </form>
              ) : (
                <p className="mt-1 text-xs text-ink-muted">Didn&apos;t agree to be published.</p>
              )}
            </div>
          )}
        </aside>
      </div>
    </Card>
  );
}
