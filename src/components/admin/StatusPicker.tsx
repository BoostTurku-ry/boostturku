"use client";

import { useFormStatus } from "react-dom";
import { applicationTone } from "@/components/admin/ui";
import { applicationStatuses, statusLabels, type ApplicationStatus } from "@/content/applications";
import { setApplicationStatus } from "@/lib/admin/actions";
import { cn } from "@/lib/cn";

const activeStyles = {
  accent: "bg-boost-soft text-boost",
  warn: "bg-warn-soft text-warn",
  info: "bg-info-soft text-info",
  good: "bg-good-soft text-good",
  muted: "bg-ink/[0.07] text-ink",
  neutral: "bg-ink/[0.07] text-ink",
};

/** One click sets the status: a segmented control of submit buttons. */
export function StatusPicker({ id, status }: { id: string; status: ApplicationStatus }) {
  return (
    <form action={setApplicationStatus}>
      <input type="hidden" name="id" value={id} />
      <Buttons status={status} />
    </form>
  );
}

function Buttons({ status }: { status: ApplicationStatus }) {
  const { pending, data } = useFormStatus();
  const shown = pending ? (String(data?.get("status")) as ApplicationStatus) : status;
  return (
    <div role="group" aria-label="Status" className="inline-flex max-w-full flex-wrap gap-0.5 rounded-lg bg-ink/[0.05] p-0.5">
      {applicationStatuses.map((s) => {
        const active = s === shown;
        return (
          <button
            key={s}
            type="submit"
            name="status"
            value={s}
            aria-pressed={active}
            disabled={pending}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] transition-colors disabled:cursor-wait",
              active ? cn("font-medium shadow-[0_1px_2px_rgb(37_3_26/0.06)]", activeStyles[applicationTone[s]]) : "text-ink-muted hover:bg-panel hover:text-ink",
            )}
          >
            {active && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
            {statusLabels[s]}
          </button>
        );
      })}
    </div>
  );
}
