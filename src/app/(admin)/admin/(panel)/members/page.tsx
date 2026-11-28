import { ArrowDown01Icon, Delete02Icon, Download04Icon, Mail01Icon, Search01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitButton } from "@/components/admin/FormButtons";
import { AdminHeader, Avatar, Card, Empty, Icon, Skeleton, Status, Tabs, buttonClass, formatDate, inputClass, textareaClass } from "@/components/admin/ui";
import { schools } from "@/content/membership";
import { deleteMember, saveMemberNotes, setMemberLeft } from "@/lib/admin/actions";
import { listMembers, type MemberFilters } from "@/lib/admin/data";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Members" };

type Params = PageProps<"/admin/members">["searchParams"];

function readFilters(params: Awaited<Params>): MemberFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const status = one(params.status);
  return {
    q: one(params.q).slice(0, 100),
    school: one(params.school),
    status: status === "left" || status === "all" ? status : "active",
  };
}

const toQuery = (f: MemberFilters) => new URLSearchParams(Object.entries(f).filter(([k, v]) => v && !(k === "status" && v === "active")) as [string, string][]).toString();

export default function MembersPage({ searchParams }: PageProps<"/admin/members">) {
  return (
    <>
      <AdminHeader
        title="Members"
        intro="The member register. Ex-members are deleted automatically 12 months after they leave."
        action={
          <Suspense>
            <ExportLink searchParams={searchParams} />
          </Suspense>
        }
      />
      <Suspense fallback={<Skeleton rows={8} />}>
        <Members searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ExportLink({ searchParams }: { searchParams: Params }) {
  const query = toQuery(readFilters(await searchParams));
  return (
    <a href={`/admin/members/export${query ? `?${query}` : ""}`} className={buttonClass("secondary")}>
      <Icon icon={Download04Icon} />
      Export CSV
    </a>
  );
}

const columns = "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_15rem_7rem_1rem]";

async function Members({ searchParams }: { searchParams: Params }) {
  const filters = readFilters(await searchParams);
  const members = await listMembers(filters);
  const statusHref = (status: string) => {
    const q = toQuery({ ...filters, status: status as MemberFilters["status"] });
    return `/admin/members${q ? `?${q}` : ""}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <form role="search" className="flex flex-1 flex-wrap gap-2">
          {filters.status !== "active" && <input type="hidden" name="status" value={filters.status} />}
          <div className="relative min-w-56 flex-1">
            <Icon icon={Search01Icon} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted" />
            <input type="search" name="q" defaultValue={filters.q} placeholder="Search by name or email" aria-label="Search" className={cn(inputClass, "pl-9")} />
          </div>
          <select name="school" defaultValue={filters.school} aria-label="School" className={cn(inputClass, "w-auto max-w-full")}>
            <option value="">All schools</option>
            {schools.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button type="submit" className={buttonClass("secondary")}>
            Search
          </button>
        </form>
        <Tabs
          current={filters.status ?? "active"}
          items={[
            { key: "active", label: "Active", href: statusHref("active") },
            { key: "left", label: "Left", href: statusHref("left") },
            { key: "all", label: "All", href: statusHref("all") },
          ]}
        />
      </div>

      <Card className="overflow-hidden">
        <div className={cn("grid gap-x-4 border-b border-line bg-canvas/50 px-5 py-2.5 text-xs text-ink-muted", columns)}>
          <span>
            {members.length} {members.length === 1 ? "member" : "members"}
          </span>
          <span className="hidden md:block">School</span>
          <span className="hidden md:block">Joined</span>
        </div>

        {members.length ? (
          <ul className="divide-y divide-line">
            {members.map((m) => (
              <li key={m.id}>
                <details className="group">
                  <summary className={cn("grid cursor-pointer list-none items-center gap-x-4 px-5 py-3 transition-colors hover:bg-canvas/60 group-open:bg-canvas/60 [&::-webkit-details-marker]:hidden", columns)}>
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar name={m.name} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink">{m.name}</span>
                        <span className="block truncate text-xs text-ink-muted">{m.email}</span>
                      </span>
                    </span>
                    <span className="hidden truncate text-[13px] text-ink-soft md:block">{m.school}</span>
                    <span className="text-[13px] text-ink-muted tabular-nums">
                      {m.left_at ? <Status tone="muted">Left</Status> : formatDate(m.joined_at)}
                    </span>
                    <Icon icon={ArrowDown01Icon} className="hidden text-ink-muted transition-transform group-open:rotate-180 md:block" />
                  </summary>

                  <div className="grid gap-6 border-t border-line bg-canvas/40 px-5 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:pl-[3.75rem]">
                    <div className="space-y-4">
                      <dl className="grid gap-4 text-sm sm:grid-cols-3">
                        <div className="md:hidden">
                          <dt className="text-xs text-ink-muted">School</dt>
                          <dd className="mt-0.5 text-ink">{m.school}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-ink-muted">Joined</dt>
                          <dd className="mt-0.5 text-ink">{formatDate(m.joined_at)}</dd>
                        </div>
                        {m.left_at && (
                          <div>
                            <dt className="text-xs text-ink-muted">Left</dt>
                            <dd className="mt-0.5 text-ink">{formatDate(m.left_at)}</dd>
                          </div>
                        )}
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-ink-muted">Interested in</dt>
                          <dd className="mt-1 flex flex-wrap gap-1.5">
                            {m.interests.length ? (
                              m.interests.map((i) => (
                                <span key={i} className="rounded-md border border-line bg-panel px-2 py-0.5 text-xs text-ink-soft">
                                  {i}
                                </span>
                              ))
                            ) : (
                              <span className="text-ink-muted">Nothing selected</span>
                            )}
                          </dd>
                        </div>
                      </dl>
                      <form action={saveMemberNotes} className="max-w-xl">
                        <input type="hidden" name="id" value={m.id} />
                        <label className="block">
                          <span className="text-xs text-ink-muted">Notes</span>
                          <textarea name="notes" defaultValue={m.notes ?? ""} rows={2} maxLength={2000} placeholder="Only the board sees these." className={cn(textareaClass, "mt-1")} />
                        </label>
                        <SubmitButton className="mt-2">Save notes</SubmitButton>
                      </form>
                    </div>
                    <div className="flex flex-wrap items-start gap-1.5">
                      <a href={`mailto:${m.email}`} className={buttonClass("secondary", "sm")}>
                        <Icon icon={Mail01Icon} />
                        Email
                      </a>
                      <form action={setMemberLeft}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="left" value={m.left_at ? "0" : "1"} />
                        <SubmitButton>{m.left_at ? "Restore membership" : "Mark as left"}</SubmitButton>
                      </form>
                      <form action={deleteMember}>
                        <input type="hidden" name="id" value={m.id} />
                        <SubmitButton
                          variant="ghost"
                          size="icon"
                          label="Delete member"
                          confirm={`Delete ${m.name} from the register permanently? This can't be undone.`}
                          className="hover:bg-boost-soft hover:text-boost"
                        >
                          <Icon icon={Delete02Icon} />
                        </SubmitButton>
                      </form>
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <Empty icon={UserGroupIcon} title={filters.q || filters.school ? "No matches" : "No members yet"}>
            {filters.q || filters.school ? "Try a different search or school." : "People who join through the website show up here."}
          </Empty>
        )}
      </Card>
    </div>
  );
}
