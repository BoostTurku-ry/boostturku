"use client";

import { useEffect, useState } from "react";
import { useNewYear } from "@/lib/holiday";

/*
 * New Year 2027: at midnight (Finnish time), a burst of confetti and a short "Happy New
 * Year 2027" at the top of the home hero, which blinks away after a few seconds. Visitors
 * from then until the end of 5 January see it once per browser session; after that it
 * switches itself off. To remove it for good, delete this file and its use in HeroSection,
 * and the "New Year 2027" block in globals.css.
 */

const SEEN = "boost-new-year-2027";
const START_DELAY = 600; // lets the hero headline settle first

const COLOURS = {
  light: ["#d52636", "#ff4145", "#e0a92e", "#25031a", "#f28b92"],
  dark: ["#ff4a52", "#ff4145", "#f2c14e", "#ffffff", "#ffd9db"],
};

type Confetti = typeof import("canvas-confetti");

async function celebrate(): Promise<Confetti> {
  const { default: confetti } = await import("canvas-confetti");
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const base = { colors: COLOURS[theme], disableForReducedMotion: true, zIndex: 40, ticks: 260, scalar: 0.9 };
  // One burst from where the greeting sits, then a cannon from each side.
  const greetingY = Math.min(0.3, (6.6 * 16) / window.innerHeight);
  confetti({ ...base, particleCount: 90, spread: 110, startVelocity: 36, origin: { x: 0.5, y: greetingY } });
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 55, angle: 60, spread: 60, startVelocity: 58, origin: { x: 0, y: 0.8 } });
    confetti({ ...base, particleCount: 55, angle: 120, spread: 60, startVelocity: 58, origin: { x: 1, y: 0.8 } });
  }, 280);
  return confetti;
}

/** Place it inside the home hero section (`relative isolate`). */
export function HeroNewYear() {
  const newYear = useNewYear();
  const [showing, setShowing] = useState(false);

  useEffect(() => {
    if (!newYear) return;
    try {
      if (sessionStorage.getItem(SEEN)) return;
    } catch {}
    let confetti: Confetti | undefined;
    let gone = false;
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {}
      setShowing(true);
      celebrate().then((c) => (gone ? c.reset() : (confetti = c)), () => {});
    }, START_DELAY);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      confetti?.reset();
    };
  }, [newYear]);

  if (!showing) return null;

  return (
    <p
      role="status"
      onAnimationEnd={() => setShowing(false)}
      className="ny-greeting pointer-events-none absolute inset-x-0 top-[5.4rem] z-10 flex justify-center px-4 sm:top-[6rem]"
    >
      <span className="inline-flex items-center gap-2.5 rounded-lg border border-line bg-surface/80 py-1 pr-3.5 pl-1 text-sm text-ink shadow-[0_6px_20px_-12px_rgb(37_3_26/0.35)] backdrop-blur-md">
        <span className="rounded-md bg-boost px-2 py-0.5 text-xs font-medium text-white">2027</span>
        Happy New Year
      </span>
    </p>
  );
}
