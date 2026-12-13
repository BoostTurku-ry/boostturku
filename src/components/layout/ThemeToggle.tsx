"use client";

import { AnimatedThemeToggler } from "@/components/magicui/animated-theme-toggler";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/cn";
import { applyTheme, type Theme } from "@/lib/theme";

/**
 * Day/night switch: Magic UI's animated theme toggler, which reveals the new
 * theme in a circle growing from the button. It runs "controlled", so the site's
 * own theme (the data-theme attribute and its saved choice) stays the one source of truth.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();

  const change = (next: Theme) => {
    const root = document.documentElement;
    // Switch every colour at once: suspend transitions for a frame, then restore them.
    root.classList.add("theme-switching");
    applyTheme(next);
    void root.offsetHeight;
    requestAnimationFrame(() => root.classList.remove("theme-switching"));
  };

  return (
    <AnimatedThemeToggler
      theme={theme}
      onThemeChange={change}
      duration={500}
      aria-label="Toggle dark mode"
      title="Toggle day / night"
      className={cn(
        "grid size-10 cursor-pointer place-items-center text-ink-soft transition-colors hover:text-ink [&_svg]:size-[19px] [&_svg]:stroke-[1.8]",
        className,
      )}
    />
  );
}
