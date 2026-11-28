import type { DashboardSquare01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import type { ApplicationStatus } from "@/content/applications";
import { cn } from "@/lib/cn";

/*
 * Admin building blocks: a soft canvas, white panels with hairline borders, small
 * coloured status pills and one accent colour. Quiet by default, clear when it matters.
 */

/* ---------------------------------------------------------------- dates */

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Helsinki" });
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Helsinki",
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));

/** "Just now", "3 h ago", "Yesterday", "4 days ago", then the date. Render only in dynamic (per-request) code. */
export function formatRelative(iso: string) {
  const minutes = (Date.now() - new Date(iso).getTime()) / 60000;
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${Math.floor(minutes)} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
  const days = Math.floor(minutes / (60 * 24));
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

/* ---------------------------------------------------------------- icons */

/** Any icon from @hugeicons/core-free-icons (the package does not export the type). */
export type IconSvgElement = typeof DashboardSquare01Icon;

export function Icon({ icon, size = 16, className }: { icon: IconSvgElement; size?: number; className?: string }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} aria-hidden className={cn("shrink-0", className)} />;
}

/* ---------------------------------------------------------------- page structure */

export function AdminHeader({
  title,
  intro,
  action,
  back,
}: {
  title: React.ReactNode;
  intro?: React.ReactNode;
  action?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-4 inline-flex items-center gap-1 text-sm text-ink-muted transition-colors hover:text-ink">
          <span aria-hidden>←</span> {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="heading text-[1.65rem] leading-tight tracking-tight text-ink">{title}</h1>
          {intro && <div className="mt-1.5 max-w-2xl text-sm text-ink-muted">{intro}</div>}
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
    </header>
  );
}

/** A raised white panel. */
export function Card({ children, className, as: Tag = "div" }: { children?: React.ReactNode; className?: string; as?: "div" | "section" }) {
  return <Tag className={cn("rounded-xl border border-line bg-panel shadow-[0_1px_2px_rgb(37_3_26/0.04)]", className)}>{children}</Tag>;
}

/** Title row at the top of a Card, separated by a hairline. */
export function CardHeader({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 border-b border-line px-5 py-3.5", className)}>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-ink-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2 text-sm">{action}</div>}
    </div>
  );
}

/** A small link in a CardHeader, e.g. "View all". */
export function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-[13px] text-ink-muted transition-colors hover:text-ink">
      {children} <span aria-hidden>→</span>
    </Link>
  );
}

/** A section title above loose content (outside cards). */
export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 className="text-sm font-semibold text-ink">{children}</h2>
      {action && <div className="text-[13px] text-ink-muted">{action}</div>}
    </div>
  );
}

/** Rows separated by hairlines, for use inside a Card. */
export function List({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cn("divide-y divide-line", className)}>{children}</ul>;
}

export function Empty({ icon, title, children, className }: { icon?: IconSvgElement; title?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      {icon && (
        <span className="mb-3 grid size-10 place-items-center rounded-full bg-canvas text-ink-muted">
          <Icon icon={icon} size={18} />
        </span>
      )}
      {title && <p className="text-sm font-medium text-ink">{title}</p>}
      {children && <div className={cn("max-w-sm text-sm text-ink-muted", title && "mt-1")}>{children}</div>}
    </div>
  );
}

export function Skeleton({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <Card className={className}>
      <div aria-busy className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-4">
            <div className="size-8 animate-pulse rounded-full bg-canvas" />
            <div className="h-3.5 animate-pulse rounded bg-canvas" style={{ width: `${30 + ((i * 17) % 35)}%` }} />
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- small pieces */

type Tone = "accent" | "neutral" | "muted" | "good" | "warn" | "info";

const toneStyles: Record<Tone, string> = {
  accent: "bg-boost-soft text-boost",
  neutral: "bg-ink/[0.06] text-ink-soft",
  muted: "bg-transparent text-ink-muted ring-1 ring-inset ring-line",
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  info: "bg-info-soft text-info",
};

/** Small coloured status pill with a dot. */
export function Status({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap", toneStyles[tone], className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current opacity-80" />
      {children}
    </span>
  );
}

export const applicationTone: Record<ApplicationStatus, Tone> = {
  new: "accent",
  reviewing: "warn",
  shortlisted: "info",
  accepted: "good",
  declined: "muted",
};

/** Count bubble, e.g. next to a nav item or tab. */
export function Count({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "accent" }) {
  return (
    <span
      className={cn(
        "inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
        tone === "accent" ? "bg-boost text-white" : "bg-ink/[0.07] text-ink-soft",
      )}
    >
      {children}
    </span>
  );
}

/** Round initials badge for people. */
export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-ink/[0.07] font-semibold text-ink-soft",
        size === "sm" && "size-7 text-[11px]",
        size === "md" && "size-9 text-xs",
        size === "lg" && "size-12 text-sm",
        className,
      )}
    >
      {initials}
    </span>
  );
}

/* ---------------------------------------------------------------- navigation */

/** Pill-style segmented filter (links, so it works without JavaScript). */
export function Tabs({ items, current, className }: { items: { href: string; label: string; key: string; count?: number }[]; current: string; className?: string }) {
  return (
    <nav aria-label="Filter" className={cn("inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg bg-ink/[0.05] p-0.5", className)}>
      {items.map((t) => {
        const active = current === t.key;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-[13px] transition-colors",
              active ? "bg-panel font-medium text-ink shadow-[0_1px_2px_rgb(37_3_26/0.08)]" : "text-ink-muted hover:text-ink",
            )}
          >
            {t.label}
            {t.count !== undefined && <span className={cn("tabular-nums", active ? "text-ink-muted" : "text-ink-muted/80")}>{t.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/** Underlined page-level tabs (e.g. Applications / Settings). */
export function PageTabs({ items, current }: { items: { href: string; label: string; key: string; count?: number }[]; current: string }) {
  return (
    <nav aria-label="Sections" className="mb-6 flex gap-6 border-b border-line text-sm">
      {items.map((t) => {
        const active = current === t.key;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px inline-flex items-center gap-2 border-b-2 pb-2.5 transition-colors",
              active ? "border-boost font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink",
            )}
          >
            {t.label}
            {t.count !== undefined && <Count>{t.count}</Count>}
          </Link>
        );
      })}
    </nav>
  );
}

/* ---------------------------------------------------------------- buttons and fields */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-paper hover:bg-ink/85",
  secondary: "border border-line bg-panel text-ink shadow-[0_1px_2px_rgb(37_3_26/0.05)] hover:bg-canvas",
  ghost: "text-ink-soft hover:bg-ink/[0.05] hover:text-ink",
  danger: "text-boost hover:bg-boost-soft",
};

export function buttonClass(variant: ButtonVariant = "secondary", size: "sm" | "md" | "icon" = "md") {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-50",
    size === "md" && "h-9 px-3.5 text-[13px]",
    size === "sm" && "h-8 px-2.5 text-[13px]",
    size === "icon" && "size-8",
    buttonVariants[variant],
  );
}

export const inputClass =
  "h-9 w-full rounded-lg border border-line bg-panel px-3 text-sm text-ink shadow-[0_1px_2px_rgb(37_3_26/0.04)] outline-none transition-[border-color,box-shadow] placeholder:text-ink-muted focus:border-ink/30 focus:ring-4 focus:ring-ink/[0.06]";
export const textareaClass = cn(inputClass, "h-auto py-2 leading-relaxed");
export const labelClass = "text-[13px] font-medium text-ink";

/** Label, control and an optional hint underneath. */
export function Field({ label, hint, children, className }: { label: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className={labelClass}>{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1.5 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

/** A toggle switch that is a real checkbox underneath, so it posts with the form. */
export function Switch({
  name,
  defaultChecked,
  checked,
  onChange,
  label,
  description,
}: {
  name?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label: string;
  description?: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] text-ink-muted">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          checked={checked}
          onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
          className="peer sr-only"
        />
        <span className="h-5 w-9 rounded-full bg-ink/15 transition-colors peer-checked:bg-boost peer-focus-visible:ring-4 peer-focus-visible:ring-boost/20" />
        <span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  );
}
