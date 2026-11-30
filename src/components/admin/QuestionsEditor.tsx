"use client";

import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import type { Question, QuestionType } from "@/content/applications";
import { Field, Icon, buttonClass, inputClass, textareaClass } from "@/components/admin/ui";
import { cn } from "@/lib/cn";

const TYPES: { value: QuestionType; label: string }[] = [
  { value: "short", label: "Short answer" },
  { value: "long", label: "Long answer" },
  { value: "select", label: "Choice" },
  { value: "url", label: "Link" },
  { value: "email", label: "Email" },
  { value: "checkbox", label: "Checkbox" },
];

type Draft = Question & { key: string; optionsText?: string };

let next = 0;
const toDraft = (q: Question): Draft => ({ ...q, key: `q${next++}`, optionsText: q.options?.join("\n") });

const checkboxClass = "size-4 rounded accent-boost";

/**
 * Edits a round's questions. The list is sent to the server as JSON in a hidden
 * input; the server cleans it (lib/admin/actions.ts parseQuestions).
 */
export function QuestionsEditor({ initial, allowPublic }: { initial: Question[]; allowPublic: boolean }) {
  const [items, setItems] = useState<Draft[]>(() => initial.map(toDraft));

  const update = (key: string, patch: Partial<Draft>) => setItems((list) => list.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  const move = (index: number, by: number) =>
    setItems((list) => {
      const to = index + by;
      if (to < 0 || to >= list.length) return list;
      const copy = [...list];
      [copy[index], copy[to]] = [copy[to], copy[index]];
      return copy;
    });

  const payload = items.map((q) => ({
    id: q.id,
    label: q.label,
    type: q.type,
    required: q.required,
    help: q.help,
    public: q.public,
    options: q.type === "select" ? (q.optionsText ?? "").split("\n").map((o) => o.trim()).filter(Boolean) : undefined,
  }));

  const iconButton = cn(buttonClass("ghost", "icon"), "size-7 text-ink-muted");

  return (
    <div>
      <input type="hidden" name="questions" value={JSON.stringify(payload)} />
      <ol className="divide-y divide-line">
        {items.map((q, i) => (
          <li key={q.key} className="flex gap-4 px-5 py-5">
            <span className="mt-7 grid size-6 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-[11px] font-semibold text-ink-soft tabular-nums">{i + 1}</span>
            <div className="grid min-w-0 flex-1 gap-4">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <Field label="Question">
                  <input className={inputClass} value={q.label} placeholder="What would you like to ask?" onChange={(e) => update(q.key, { label: e.target.value })} />
                </Field>
                <Field label="Answer type">
                  <select className={inputClass} value={q.type} onChange={(e) => update(q.key, { type: e.target.value as QuestionType })}>
                    {TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              {q.type === "select" && (
                <Field label="Options" hint="One per line.">
                  <textarea rows={3} className={textareaClass} value={q.optionsText ?? ""} onChange={(e) => update(q.key, { optionsText: e.target.value })} />
                </Field>
              )}
              <Field label="Help text (optional)">
                <input className={inputClass} value={q.help ?? ""} onChange={(e) => update(q.key, { help: e.target.value })} />
              </Field>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-soft">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={q.required} onChange={(e) => update(q.key, { required: e.target.checked })} className={checkboxClass} />
                    Required
                  </label>
                  {allowPublic && (
                    <label className="flex cursor-pointer items-center gap-2">
                      <input type="checkbox" checked={Boolean(q.public)} onChange={(e) => update(q.key, { public: e.target.checked })} className={checkboxClass} />
                      Show on candidates page
                    </label>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up" className={iconButton}>
                    <Icon icon={ArrowUp01Icon} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" title="Move down" className={iconButton}>
                    <Icon icon={ArrowDown01Icon} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems((list) => list.filter((x) => x.key !== q.key))}
                    aria-label="Remove question"
                    title="Remove question"
                    className={cn(iconButton, "hover:bg-boost-soft hover:text-boost")}
                  >
                    <Icon icon={Delete02Icon} />
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="border-t border-line px-5 py-4">
        <button
          type="button"
          onClick={() => setItems((list) => [...list, toDraft({ id: "", label: "", type: "short", required: false })])}
          className={buttonClass("secondary", "sm")}
        >
          <Icon icon={Add01Icon} />
          Add a question
        </button>
      </div>
    </div>
  );
}
