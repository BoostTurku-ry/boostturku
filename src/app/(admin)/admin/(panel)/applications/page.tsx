import { Add01Icon, ArrowRight01Icon, File02Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SubmitButton } from "@/components/admin/FormButtons";
import { AdminHeader, Card, CardHeader, Count, Empty, Field, Icon, List, Skeleton, Status, buttonClass, inputClass } from "@/components/admin/ui";
import { applicationKinds, applyMenu } from "@/content/applications";
import { createRound } from "@/lib/admin/actions";
import { listRounds, type AdminRound } from "@/lib/admin/data";
import { roundState } from "@/lib/applications";
import { formatShortDate } from "@/lib/helsinki-time";

export const metadata: Metadata = { title: "Applications" };

export default function ApplicationsPage() {
  return (
    <>
      <AdminHeader
        title="Applications"
        intro="Application rounds for the programs, the board and the chairperson. Open a round to review who applied."
        action={
          <button type="button" popoverTarget="new-round" className={buttonClass("primary")}>
            <Icon icon={Add01Icon} />
            New round
          </button>
        }
      />
      <NewRoundDialog />
      <Suspense fallback={<Skeleton rows={5} />}>
        <Rounds />
      </Suspense>
    </>
  );
}

/** A native popover: opens from the header button, closes on Esc or outside click. */
function NewRoundDialog() {
  return (
    <div
      id="new-round"
      popover="auto"
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-0 text-ink shadow-[0_24px_60px_-20px_rgb(37_3_26/0.35)] backdrop:bg-black/30"
    >
      <form action={createRound}>
        <div className="border-b border-line px-6 py-4">
          <h2 className="heading text-lg">New application round</h2>
          <p className="mt-1 text-[13px] text-ink-muted">It starts as a draft with the usual questions, so you can check it before it goes live.</p>
        </div>
        <div className="space-y-4 px-6 py-5">
          <Field label="For">
            <select name="kind" required className={inputClass}>
              {applyMenu.map((group) => (
                <optgroup key={group.title} label={group.title}>
                  {group.kinds.map((k) => (
                    <option key={k} value={k}>
                      {applicationKinds[k].label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>
          <Field label="Title" hint="Leave empty to use the program name and year.">
            <input name="title" placeholder="e.g. Startup Journey 2027" className={inputClass} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Opens">
              <input type="datetime-local" name="opens_at" required className={inputClass} />
            </Field>
            <Field label="Closes" hint="Leave empty for no closing date.">
              <input type="datetime-local" name="closes_at" className={inputClass} />
            </Field>
          </div>
          <p className="text-xs text-ink-muted">Times are Finnish time. A round with no closing date stays open until you unpublish it, e.g. for volunteers.</p>
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button type="button" popoverTarget="new-round" popoverTargetAction="hide" className={buttonClass("ghost")}>
            Cancel
          </button>
          <SubmitButton variant="primary" size="md">
            Create draft
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}

function roundStatus(r: AdminRound) {
  const state = roundState(r);
  if (!r.is_published) return <Status tone="muted">Draft</Status>;
  if (state === "open") return <Status tone="good">Open</Status>;
  if (state === "upcoming") return <Status tone="info">Scheduled</Status>;
  return <Status tone="neutral">Closed</Status>;
}

function RoundRow({ r }: { r: AdminRound }) {
  return (
    <li>
      <Link
        href={`/admin/applications/${r.id}`}
        className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3.5 transition-colors hover:bg-canvas/60 md:grid-cols-[minmax(0,1fr)_7rem_9rem_11rem_1rem]"
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-ink">{r.title}</span>
          <span className="block text-xs text-ink-muted">{applicationKinds[r.kind].label}</span>
        </span>
        <span className="justify-self-end md:justify-self-start">{roundStatus(r)}</span>
        <span className="text-[13px] text-ink-soft tabular-nums">
          {r.application_count} {r.application_count === 1 ? "application" : "applications"}
          {r.new_count > 0 && <span className="block text-xs font-medium text-boost">{r.new_count} new</span>}
        </span>
        <span className="text-[13px] text-ink-muted tabular-nums">
          {formatShortDate(r.opens_at)} – {r.closes_at ? formatShortDate(r.closes_at) : "no end"}
        </span>
        <Icon icon={ArrowRight01Icon} className="hidden text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink md:block" />
      </Link>
    </li>
  );
}

async function Rounds() {
  await connection();
  const rounds = await listRounds();
  const groups = [
    { title: "Open and scheduled", items: rounds.filter((r) => r.is_published && roundState(r) !== "closed") },
    { title: "Drafts", items: rounds.filter((r) => !r.is_published) },
    { title: "Closed", items: rounds.filter((r) => r.is_published && roundState(r) === "closed") },
  ];

  if (!rounds.length)
    return (
      <Card>
        <Empty icon={File02Icon} title="No application rounds yet">
          Create the first one with the New round button.
        </Empty>
      </Card>
    );

  return (
    <div className="space-y-6">
      {groups
        .filter((g) => g.items.length)
        .map((g) => (
          <Card as="section" key={g.title}>
            <CardHeader
              title={
                <span className="flex items-center gap-2">
                  {g.title} <Count>{g.items.length}</Count>
                </span>
              }
            />
            <div className="hidden grid-cols-[minmax(0,1fr)_7rem_9rem_11rem_1rem] gap-x-4 border-b border-line bg-canvas/50 px-5 py-2 text-xs text-ink-muted md:grid">
              <span>Round</span>
              <span>Status</span>
              <span>Applications</span>
              <span>Dates</span>
            </div>
            <List>
              {g.items.map((r) => (
                <RoundRow key={r.id} r={r} />
              ))}
            </List>
          </Card>
        ))}
    </div>
  );
}
