"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useHolidaySeason } from "@/lib/holiday";

/*
 * Christmas 2026: a quiet, wordless winter touch. Behind the home hero, snowflakes drift
 * down and, on the dark theme, the northern lights ripple across the sky; the header
 * logo wears a Santa hat. It all switches itself off on 1 January 2027. To remove it for
 * good, delete this file and its two uses (HeroSection, SiteHeader) and the
 * "Christmas 2026" block in globals.css.
 */

/** A six-armed snow crystal. */
function Snowflake({ className, size }: { className?: string; size: number }) {
  return (
    <svg aria-hidden viewBox="-12 -12 24 24" width={size} height={size} className={className}>
      <g stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((turn) => (
          <path key={turn} transform={`rotate(${turn})`} d="M0 0V-10M0-5.5L3-8.5M0-5.5L-3-8.5" />
        ))}
      </g>
    </svg>
  );
}

/*
 * The flakes: spread evenly across the hero (golden-ratio steps), each with its own
 * size, speed, sway and start. Smaller ones are fainter, so the snow has some depth.
 * Phones get the first twelve.
 */
const pseudoRandom = (i: number, salt: number) => {
  const v = Math.sin((i + 1) * salt) * 43758.5453;
  return v - Math.floor(v);
};
const FLAKES = Array.from({ length: 24 }, (_, i) => {
  const size = 8 + pseudoRandom(i, 12.9) * 9;
  const fall = 16 + pseudoRandom(i, 78.2) * 12;
  return {
    x: ((i * 0.618034) % 1) * 100,
    size,
    fall,
    sway: 3.8 + pseudoRandom(i, 39.4) * 2.4,
    delay: -pseudoRandom(i, 93.1) * fall,
    depth: 0.6 + ((size - 8) / 9) * 0.4,
  };
});
const FLAKES_ON_PHONES = 12;

/*
 * The northern lights: curtains of thin vertical rays hanging from a slowly rippling
 * line, brightest along the lower edge and fading upwards, like the real thing. Drawn
 * small on a canvas and softened with a blur; it pauses when the hero is off screen.
 */
type Curtain = { base: number; height: number; colour: string; tint: string; alpha: number; speed: number; seed: number };
const CURTAINS: Curtain[] = [
  { base: 0.62, height: 0.42, colour: "94 242 170", tint: "70 200 220", alpha: 0.5, speed: 1, seed: 0 },
  { base: 0.42, height: 0.3, colour: "90 220 200", tint: "150 120 240", alpha: 0.28, speed: 0.7, seed: 2.4 },
];
const SCALE = 0.75; // drawn a little under full size; the light blur hides it and it is cheaper

function drawAurora(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineWidth = 1.2;
  for (const c of CURTAINS) {
    const time = t * c.speed + c.seed * 10;
    for (let x = -10; x < w + 10; x += 1.5) {
      const u = x / w;
      // The fold line: a few slow waves on top of each other.
      const y =
        h * c.base +
        h * 0.09 * Math.sin(u * 5.2 + time * 0.35 + c.seed) +
        h * 0.05 * Math.sin(u * 11.3 - time * 0.5) +
        h * 0.02 * Math.sin(u * 23 + time * 0.9);
      // Brightness rolls along the curtain, so bright folds drift across.
      const fold = 0.55 + 0.45 * Math.sin(u * 7.1 - time * 0.6 + c.seed) * Math.sin(u * 2.3 + time * 0.2);
      // Fine streaks, the separate rays of the curtain, shimmering slowly.
      const streak = 0.6 + 0.25 * Math.sin(x * 0.9 + Math.sin(x * 0.13) * 3 + time * 0.7) + 0.15 * Math.sin(x * 0.37 - time * 0.4);
      const glow = Math.max(0, fold * streak);
      if (glow < 0.05) continue;
      const rayHeight = h * c.height * (0.6 + 0.4 * Math.sin(u * 17 + time * 0.8));
      const pieces = 6;
      for (let k = 0; k < pieces; k++) {
        const f = k / pieces;
        const a = c.alpha * glow * (1 - f) ** 1.6;
        ctx.strokeStyle = `rgb(${k < 3 ? c.colour : c.tint} / ${a})`;
        ctx.beginPath();
        ctx.moveTo(x, y - rayHeight * f);
        ctx.lineTo(x, y - rayHeight * (f + 1 / pieces));
        ctx.stroke();
      }
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

function NorthernLights({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let visible = true;
    let lastDraw = 0;
    const start = performance.now();

    const size = () => {
      canvas.width = Math.round(canvas.clientWidth * SCALE);
      canvas.height = Math.round(canvas.clientHeight * SCALE);
    };
    const paint = (now: number) => drawAurora(ctx, canvas.width, canvas.height, (now - start) / 1000);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden || now - lastDraw < 33) return; // about 30 frames a second
      lastDraw = now;
      paint(now);
    };

    size();
    paint(start + 4000);
    if (!still) frame = requestAnimationFrame(tick);
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    seen.observe(canvas);
    const onResize = () => {
      size();
      paint(performance.now());
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [still]);

  return <canvas ref={ref} aria-hidden className="xmas-aurora absolute inset-x-0 top-0 h-[62%] w-full blur-[3px]" />;
}

/** The winter sky behind the home hero. Place it first inside a `relative isolate overflow-hidden` section. */
export function HeroChristmas() {
  const season = useHolidaySeason();
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  if (!season) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {theme === "dark" && <NorthernLights still={!!reduceMotion} />}
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={`xmas-flake absolute -top-6 ${i >= FLAKES_ON_PHONES ? "hidden sm:block" : ""}`}
          style={{ left: `${f.x}%`, opacity: f.depth, animationDuration: `${f.fall}s`, animationDelay: `${f.delay}s` }}
        >
          <span className="xmas-sway block" style={{ animationDuration: `${f.sway}s` }}>
            <Snowflake size={f.size} className="text-[#7aa6cd] opacity-90 dark:text-white dark:opacity-70" />
          </span>
        </span>
      ))}
    </div>
  );
}

/* The hat's fur trim: overlapping puffs along the brim, for a soft, fluffy edge. */
const FUR = Array.from({ length: 10 }, (_, i) => ({ x: 6 + i * 3.6, y: 31.6 - i * 0.28, r: i % 2 ? 3.1 : 3.5 }));
const POMPOM = [
  { x: 41, y: 21.4, r: 3.3 },
  { x: 38.6, y: 20.2, r: 1.9 },
  { x: 43.3, y: 20, r: 1.9 },
  { x: 39, y: 23.6, r: 1.9 },
  { x: 43, y: 23.4, r: 1.9 },
  { x: 41, y: 18.6, r: 1.8 },
];

/**
 * A small Santa hat perched at an angle on the top-left of the B, its tip flopping over
 * with the pompom hanging. Flat tones give the cloth some shape (no gradients), and the
 * fur is built from soft puffs. Place it inside the `relative` logo link.
 */
export function LogoHat() {
  const season = useHolidaySeason();
  if (!season) return null;

  return (
    <svg
      aria-hidden
      viewBox="0 0 48 40"
      className="pointer-events-none absolute -top-[0.62rem] -left-[0.42rem] w-[1.2rem] -rotate-[14deg] sm:-top-[0.72rem] sm:-left-[0.48rem] sm:w-[1.4rem]"
    >
      {/* The cloth: up from the brim, over the crown, and the tip drooping to the right. */}
      <path d="M7 31C8 22 13 12 22 7 28 4 35 5 39 10 41.5 13 42 17 41 20 39 17 36 14.5 33 14.5 33 20 35 25 37 29Z" fill="#c41e2a" />
      {/* Shadow down the far side and under the fold, a soft light down the near side. */}
      <path d="M33 14.5C33 20 35 25 37 29L31.5 29.6C29.8 24 30 19 33 14.5Z" fill="#9c1520" />
      <path d="M33 14.5C36 14.5 39 17 41 20 38.4 18.7 35.8 17.6 33 17.3Z" fill="#7f1019" />
      <path d="M10.5 28C11.5 21 15 14.5 21 10.5" stroke="#e35a63" strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.75} />
      {/* Fur and pompom: a slightly larger grey layer underneath gives them an edge and some depth. */}
      <g fill="#d8d0c7">
        <rect x={5} y={28.4} width={36} height={6.4} rx={3.2} transform="rotate(-4.5 23 31.6)" />
        {FUR.map((p, i) => <circle key={i} cx={p.x} cy={p.y + 0.4} r={p.r + 0.7} />)}
        {POMPOM.map((p, i) => <circle key={i} cx={p.x} cy={p.y + 0.3} r={p.r + 0.6} />)}
      </g>
      <g fill="#fff">
        <rect x={5.4} y={28.6} width={35.2} height={5.4} rx={2.7} transform="rotate(-4.5 23 31.6)" />
        {FUR.map((p, i) => <circle key={i} cx={p.x} cy={p.y - 0.2} r={p.r} />)}
        {POMPOM.map((p, i) => <circle key={i} cx={p.x} cy={p.y - 0.2} r={p.r} />)}
      </g>
    </svg>
  );
}
