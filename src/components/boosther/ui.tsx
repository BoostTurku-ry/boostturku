import { cn } from "@/lib/cn";

/**
 * Building blocks for the BoostHer page, which follows the BoostHer brand guide
 * instead of the Boost site: Playfair Display headings with a red italic accent,
 * Source Serif body text, Montserrat caps labels, square photos and flat colour bands.
 */

export function BhContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[70rem] px-5 sm:px-8 lg:px-10", className)}>{children}</div>;
}

/** Small caps label (Montserrat), for sources, item titles and the partner strip. */
export const bhLabel = "font-bh-label text-[11px] font-semibold uppercase tracking-[0.22em]";

/** The accent word in a heading: italic, in Boost red on light bands, rosa on dark ones. */
export function Em({ children, tone = "red" }: { children: React.ReactNode; tone?: "red" | "rosa" | "white" }) {
  return (
    <em className={cn("font-medium italic", tone === "red" ? "text-bh-accent" : tone === "rosa" ? "text-bh-blush" : "text-white")}>
      {children}
    </em>
  );
}

/**
 * Heading face. Put a size before it in `cn()` (not after): tailwind-merge drops a
 * line-height that comes before a font size.
 */
export const bhHeading = "font-bh-display font-semibold leading-[1.1] tracking-[-0.015em] text-balance";

/** Section title size, shared by every band. */
export const bhSectionTitle = cn("text-[clamp(2.1rem,1.6rem+2.4vw,3.3rem)]", bhHeading);

type ButtonTone = "red" | "ghost" | "white" | "outlineLight";

const tones: Record<ButtonTone, string> = {
  red: "border-bh-red bg-bh-red text-white hover:border-bh-red-dark hover:bg-bh-red-dark",
  ghost: "border-bh-ink text-bh-ink hover:bg-bh-ink hover:text-bh-paper",
  white: "border-white bg-white text-bh-navy hover:border-bh-blush hover:bg-bh-blush",
  outlineLight: "border-white/60 text-white hover:border-white hover:bg-white hover:text-bh-navy",
};

/** Caps buttons with a slim border and barely rounded corners, as in the brand guide. */
export function bhButton(tone: ButtonTone = "red", size: "md" | "sm" = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border-[1.5px] font-bh-label font-semibold uppercase tracking-[0.1em] transition-colors duration-200",
    size === "md" ? "min-h-[3.25rem] px-6 text-[12.5px]" : "min-h-10 px-4 text-[11px]",
    tones[tone],
  );
}
