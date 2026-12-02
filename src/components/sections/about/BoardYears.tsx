"use client";

import { useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/cn";

type PastBoard = { year: number; members: { name: string; role?: string }[] };

/**
 * The board section with a year switcher: the current board with photos, earlier
 * boards as names only. Years without names yet are shown but can't be opened.
 */
export function BoardYears({
  currentYear,
  current,
  past,
  intro,
  action,
}: {
  currentYear: number;
  /** The current board's photo grid, rendered on the server. */
  current: React.ReactNode;
  past: PastBoard[];
  intro: string;
  action: React.ReactNode;
}) {
  const [year, setYear] = useState(currentYear);
  const board = past.find((b) => b.year === year);
  const years = [{ year: currentYear, members: [{ name: "" }] }, ...past];

  return (
    <>
      <SectionHeading
        title={`Board ${year}`}
        intro={year === currentYear ? intro : `The student board that ran Boost in ${year}.`}
        action={action}
      />

      <div role="tablist" aria-label="Board by year" className="mt-10 flex flex-wrap gap-1.5">
        {years.map((b) => {
          const empty = b.members.length === 0;
          const active = b.year === year;
          return (
            <button
              key={b.year}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={empty}
              title={empty ? "Names coming soon" : undefined}
              onClick={() => setYear(b.year)}
              className={cn(
                "h-8 rounded-sm border px-2.5 text-[13px] tabular-nums transition-colors sm:h-9 sm:px-3.5 sm:text-sm",
                active ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink hover:text-ink",
                empty && "cursor-not-allowed border-dashed opacity-45 hover:border-line hover:text-ink-soft",
              )}
            >
              {b.year}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" aria-label={`Board ${year}`} className="mt-10">
        {year === currentYear || !board ? (
          current
        ) : (
          <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {board.members.map((m) => (
              <li key={m.name} className="rounded-xl border border-line bg-paper px-4 py-4 sm:px-6 sm:py-5">
                <p className="font-semibold text-ink">{m.name}</p>
                <p className="meta-label mt-1 text-ink-muted">{m.role ?? "Board member"}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
