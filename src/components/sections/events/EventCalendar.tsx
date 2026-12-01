"use client";

import { useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

/** An event placed on the calendar. Dates are already in Turku time (YYYY-MM-DD). */
export type CalendarEvent = {
  id: string;
  title: string;
  url: string;
  date: string;
  time: string;
  upcoming: boolean;
};

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

const monthKey = (date: string) => date.slice(0, 7);

function shiftMonth(key: string, by: number) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
}

/** Every day of the month, with its weekday (Monday = 0). */
function daysOfMonth(key: string) {
  const [y, m] = key.split("-").map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1, i + 1));
    return { date: d.toISOString().slice(0, 10), day: i + 1, weekday: (d.getUTCDay() + 6) % 7 };
  });
}

/** Today in Turku, or null during server render and hydration. */
function useToday() {
  return useSyncExternalStore(
    () => () => {},
    () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date()),
    () => null,
  );
}

/**
 * The lu.ma calendar as one slim row of the month's days, the same width as the
 * event cards below it. Days with upcoming events are red, past ones get a dot,
 * and hovering (or focusing) a day shows what's on.
 */
export function EventCalendar({ events, initialMonth }: { events: CalendarEvent[]; initialMonth: string }) {
  const [month, setMonth] = useState(initialMonth);
  const today = useToday();

  const months = events.map((e) => monthKey(e.date)).sort();
  const first = months[0] ?? initialMonth;
  const last = months.at(-1) ?? initialMonth;

  const byDate = new Map<string, CalendarEvent[]>();
  for (const event of events) byDate.set(event.date, [...(byDate.get(event.date) ?? []), event]);
  for (const list of byDate.values()) list.sort((a, b) => a.time.localeCompare(b.time));
  const days = daysOfMonth(month);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-paper p-4 md:flex-row md:items-center md:gap-6 md:px-5">
      <div className="flex items-center justify-between gap-3 md:w-56 md:shrink-0">
        <h3 className="heading whitespace-nowrap text-lg" aria-live="polite">
          {monthLabel(month)}
        </h3>
        <div className="flex gap-1.5">
          <MonthButton label="Previous month" disabled={month <= first} onClick={() => setMonth(shiftMonth(month, -1))}>
            ←
          </MonthButton>
          <MonthButton label="Next month" disabled={month >= last} onClick={() => setMonth(shiftMonth(month, 1))}>
            →
          </MonthButton>
        </div>
      </div>

      {/* On phones the row scrolls sideways; from md up it fits the width. */}
      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:min-w-0 md:flex-1 md:overflow-visible md:px-0">
        <ol className="grid min-w-[60rem] md:min-w-0" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
          {days.map((d, i) => {
            const dayEvents = byDate.get(d.date) ?? [];
            const upcoming = dayEvents.some((e) => e.upcoming);
            const weekend = d.weekday >= 5;
            const mark = (
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full text-[13px] tabular-nums transition-colors",
                  upcoming
                    ? "bg-boost font-semibold text-white group-hover:bg-boost-dark"
                    : dayEvents.length > 0
                      ? "text-ink group-hover:bg-ink/[0.06]"
                      : weekend
                        ? "text-ink-muted/60"
                        : "text-ink-soft",
                  d.date === today && !upcoming && "ring-1 ring-ink",
                )}
              >
                {d.day}
              </span>
            );
            return (
              <li
                key={d.date}
                className={cn("group relative flex flex-col items-center gap-1 py-1", d.weekday === 0 && i > 0 && "border-l border-line")}
              >
                <span aria-hidden className="meta-label text-[9px] text-ink-muted">
                  {WEEKDAYS[d.weekday]}
                </span>
                {dayEvents.length > 0 ? (
                  <a
                    href={dayEvents[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${d.day} ${monthLabel(month)}: ${dayEvents.map((e) => e.title).join(", ")}`}
                    className="rounded-full"
                  >
                    {mark}
                  </a>
                ) : (
                  mark
                )}
                <span
                  aria-hidden
                  className={cn("size-1 rounded-full", dayEvents.length > 0 && !upcoming ? "bg-ink-muted/60" : "bg-transparent")}
                />

                {/* What's on, shown on hover or keyboard focus */}
                {dayEvents.length > 0 && (
                  <div
                    className={cn(
                      "absolute top-full z-30 hidden w-60 pt-1.5 group-focus-within:block group-hover:block",
                      i < 4 ? "left-0" : i > days.length - 5 ? "right-0" : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <ul className="space-y-2.5 rounded-lg bg-night p-3 text-left text-white shadow-[0_18px_40px_-20px_rgb(37_3_26/0.7)]">
                      {dayEvents.map((e) => (
                        <li key={e.id}>
                          <a href={e.url} target="_blank" rel="noopener noreferrer" className="block hover:text-white/80">
                            <span className={cn("meta-label text-[10px]", e.upcoming ? "text-boost-ultra" : "text-white/55")}>
                              {e.time} · {e.upcoming ? "Upcoming" : "Past"}
                            </span>
                            <span className="mt-0.5 block text-sm leading-snug">{e.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function MonthButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-sm border border-line text-sm text-ink transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}
