"use client";

import { useFormStatus } from "react-dom";
import { buttonClass } from "@/components/admin/ui";
import { cn } from "@/lib/cn";

type SubmitButtonProps = {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
  /** Ask before submitting (e.g. "Delete this member permanently?"). */
  confirm?: string;
  /** Accessible name, needed for icon-only buttons. */
  label?: string;
  className?: string;
};

/** Submit button for admin forms: disables while pending and can ask for confirmation. */
export function SubmitButton({ children, variant = "secondary", size = "sm", confirm, label, className }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={label}
      title={label}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
      className={cn(buttonClass(variant, size), pending && "cursor-wait", className)}
    >
      {children}
    </button>
  );
}
