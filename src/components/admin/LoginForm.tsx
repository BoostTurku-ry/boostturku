"use client";

import { Mail01Icon } from "@hugeicons/core-free-icons";
import { useActionState } from "react";
import { Field, Icon, buttonClass, inputClass } from "@/components/admin/ui";
import { requestSignInLink, type LoginState } from "@/lib/admin/actions";
import { cn } from "@/lib/cn";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestSignInLink, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div role="status" className="flex gap-3 rounded-xl border border-line bg-canvas p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-good-soft text-good">
          <Icon icon={Mail01Icon} />
        </span>
        <div>
          <p className="text-sm font-medium text-ink">Check your inbox</p>
          <p className="mt-0.5 text-[13px] text-ink-soft">{state.message}</p>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <Field label="Board email">
        <input type="email" name="email" required autoComplete="email" placeholder="you@boostturku.com" className={cn(inputClass, "h-10")} />
      </Field>
      {state.status === "error" && <p className="text-[13px] text-boost">{state.message}</p>}
      <button type="submit" disabled={pending} className={cn(buttonClass("primary"), "h-10 w-full")}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
