"use client";

import { startTransition, useActionState, useState } from "react";
import { QuestionsEditor } from "@/components/admin/QuestionsEditor";
import { Card, CardHeader, Field, Switch, buttonClass, inputClass, textareaClass } from "@/components/admin/ui";
import type { Question } from "@/content/applications";
import { saveRound, type SaveRoundState } from "@/lib/admin/actions";
import { cn } from "@/lib/cn";

type RoundSettingsFormProps = {
  round: {
    id: string;
    kind: string;
    title: string;
    intro: string;
    is_published: boolean;
    show_candidates: boolean;
    questions: Question[];
  };
  /** Helsinki wall-clock values for the datetime inputs. */
  opensLocal: string;
  closesLocal: string;
};

export function RoundSettingsForm({ round, opensLocal, closesLocal }: RoundSettingsFormProps) {
  const [state, action, pending] = useActionState<SaveRoundState, FormData>(saveRound, { status: "idle" });
  const [dirty, setDirty] = useState(false);
  const [noDeadline, setNoDeadline] = useState(!closesLocal);
  const isChair = round.kind === "chair";
  const message = pending ? "Saving…" : dirty ? "Unsaved changes" : state.message;

  return (
    // Submitted by hand instead of <form action>: React resets forms after an action,
    // which would snap the question-type dropdowns back to their first option.
    <form
      className="space-y-6"
      onChange={() => setDirty(true)}
      onClick={(e) => {
        // Question edits that don't fire a change event (move, remove, add) also count.
        if ((e.target as HTMLElement).closest("button[type=button]")) setDirty(true);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setDirty(false);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="id" value={round.id} />
      <input type="hidden" name="kind" value={round.kind} />

      <Card as="section">
        <CardHeader title="Visibility" />
        <div className="divide-y divide-line">
          <div className="px-5 py-4">
            <Switch
              name="is_published"
              defaultChecked={round.is_published}
              label="Published"
              description="The form accepts applications between the opening and closing time, and the program page shows an Apply button."
            />
          </div>
          {isChair && (
            <div className="px-5 py-4">
              <Switch
                name="show_candidates"
                defaultChecked={round.show_candidates}
                label="Candidates page"
                description="Show the candidates you approve at /apply/chair/candidates. Only applicants who agreed to be published can be shown."
              />
            </div>
          )}
        </div>
      </Card>

      <Card as="section">
        <CardHeader title="Details" />
        <div className="space-y-5 px-5 py-5">
          <Field label="Title">
            <input name="title" defaultValue={round.title} required className={inputClass} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Opens" hint="Finnish time">
              <input type="datetime-local" name="opens_at" defaultValue={opensLocal} required className={inputClass} />
            </Field>
            <Field label="Closes" hint={noDeadline ? "No closing date: open until you unpublish it." : "Finnish time"}>
              <input
                type="datetime-local"
                name="closes_at"
                defaultValue={closesLocal}
                required={!noDeadline}
                disabled={noDeadline}
                className={cn(inputClass, noDeadline && "opacity-50")}
              />
            </Field>
          </div>
          <Switch
            name="no_deadline"
            checked={noDeadline}
            onChange={setNoDeadline}
            label="No closing date"
            description="Keep the round open all the time, e.g. for volunteers. Each application is deleted 12 months after it's sent."
          />
          <Field label="Introduction" hint="Shown next to the form. Optional. Markdown works: **bold**, lists and links.">
            <textarea
              name="intro"
              rows={6}
              defaultValue={round.intro}
              placeholder={isChair ? "Timeline, what the role involves, the association meeting date…" : "What happens after applying, key dates…"}
              className={textareaClass}
            />
          </Field>
        </div>
      </Card>

      <Card as="section">
        <CardHeader title="Questions" description="Name and email are always asked. Answers stay linked to a question even if you rename it." />
        <QuestionsEditor initial={round.questions} allowPublic={isChair} />
      </Card>

      <div className="sticky bottom-4 z-10">
        <Card className="flex items-center justify-between gap-4 px-4 py-3 shadow-[0_12px_32px_-12px_rgb(37_3_26/0.25)]">
          <p
            role="status"
            className={cn("text-[13px]", state.status === "error" && !dirty && !pending ? "text-boost" : dirty ? "text-ink-soft" : "text-ink-muted")}
          >
            {message ?? "All changes saved."}
          </p>
          <button type="submit" disabled={pending} className={buttonClass("primary")}>
            {pending ? "Saving…" : "Save changes"}
          </button>
        </Card>
      </div>
    </form>
  );
}
