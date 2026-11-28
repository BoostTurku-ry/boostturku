"use client";

import { UserAdd01Icon } from "@hugeicons/core-free-icons";
import { useActionState } from "react";
import { Field, Icon, buttonClass, inputClass } from "@/components/admin/ui";
import { addAdmin, type AccessState } from "@/lib/admin/actions";
import { cn } from "@/lib/cn";

export function AddAdminForm() {
  const [state, action, pending] = useActionState<AccessState, FormData>(addAdmin, { status: "idle" });
  return (
    <form action={action} className="space-y-4">
      <Field label="Email">
        <input type="email" name="email" required placeholder="name@boostturku.com" className={inputClass} />
      </Field>
      <Field label="Name or role" hint="Optional, e.g. “Head of Events”.">
        <input type="text" name="name" className={inputClass} />
      </Field>
      <button type="submit" disabled={pending} className={cn(buttonClass("primary"), "w-full")}>
        <Icon icon={UserAdd01Icon} />
        {pending ? "Adding…" : "Give access"}
      </button>
      {state.message && (
        <p role="status" className={cn("text-[13px]", state.status === "error" ? "text-boost" : "text-good")}>
          {state.message}
        </p>
      )}
    </form>
  );
}
