"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BhContainer } from "@/components/boosther/ui";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { boostHerNav } from "@/content/boosther";
import { cn } from "@/lib/cn";

/** The BoostHer logo; its navy "Her" turns rosa in dark mode so it stays readable. */
function Logo() {
  return (
    <>
      <Image src="/images/boosther/logo.png" alt="" width={720} height={289} preload className="h-auto w-full dark:hidden" />
      <Image src="/images/boosther/logo-dark.png" alt="" width={720} height={289} className="hidden h-auto w-full dark:block" />
    </>
  );
}

/**
 * The BoostHer logo and in-page links, set in the Boost site's nav type so the two
 * sites feel related; the theme switch is shared with the Boost site.
 */
export function BoostHerHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b bg-bh-paper py-3 font-sans transition-colors duration-300",
        scrolled && !open ? "border-bh-ink/10" : "border-transparent",
      )}
    >
      <BhContainer className="flex items-center justify-between gap-6">
        <Link href="/boosther" aria-label="BoostHer home" className="relative z-10 block w-28 sm:w-32" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="BoostHer" className="hidden items-center lg:flex">
          {boostHerNav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm px-4 py-2 text-[14.5px] text-bh-ink/75 transition-colors hover:bg-bh-ink/[0.06] hover:text-bh-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="relative z-10 flex items-center gap-2">
          <ThemeToggle className="border-bh-ink/15 bg-transparent text-bh-ink hover:border-bh-ink/40" />
          <a
            href="#join"
            className="hidden h-10 items-center rounded-sm bg-bh-red px-5 text-sm font-medium text-white transition-colors hover:bg-bh-red-dark sm:inline-flex"
          >
            Join us
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="boosther-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-sm border border-bh-ink/15 lg:hidden"
          >
            <span aria-hidden className="relative block h-2.5 w-4">
              <span className={cn("absolute left-0 h-px w-4 bg-bh-ink transition-all duration-300", open ? "top-1/2 rotate-45" : "top-0")} />
              <span className={cn("absolute left-0 h-px w-4 bg-bh-ink transition-all duration-300", open ? "top-1/2 -rotate-45" : "top-full")} />
            </span>
          </button>
        </div>
      </BhContainer>

      <div id="boosther-menu" hidden={!open} className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-bh-paper px-5 pt-6 pb-10 sm:px-8 lg:hidden">
        <nav aria-label="BoostHer menu" className="flex flex-col">
          {boostHerNav.map((item, i) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-bh-ink/15 py-4">
              <span className="meta-label text-bh-ink/55">{String(i + 1).padStart(2, "0")}</span>
              <span className="heading text-3xl text-bh-ink">{item.label}</span>
            </a>
          ))}
        </nav>
        <a href="#join" onClick={() => setOpen(false)} className="mt-8 flex h-12 w-full items-center justify-center rounded-sm bg-bh-red text-[15px] font-medium text-white">
          Join us
        </a>
        <Link href="/" className="mt-4 block py-2 text-center text-sm text-bh-ink/70 hover:text-bh-ink">
          Boost Turku main site
        </Link>
      </div>
    </header>
  );
}
