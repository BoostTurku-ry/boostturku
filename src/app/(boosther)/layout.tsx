import { BoostHerFooter } from "@/components/boosther/BoostHerFooter";
import { BoostHerHeader } from "@/components/boosther/BoostHerHeader";
import { ScrollBar } from "@/components/layout/ScrollBar";
import { boostHerFonts } from "@/styles/boosther-fonts";

/**
 * BoostHer's own chrome: its logo, fonts and palette instead of the Boost header and
 * footer, since the page stands in for the old boosther.boostturku.com. It shares the
 * site's light/dark setting (the device's by default); the bh-* tokens carry both palettes.
 */
export default function BoostHerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${boostHerFonts} flex flex-1 flex-col bg-bh-paper font-bh-body text-[1.0625rem] leading-[1.65] text-bh-ink selection:bg-bh-red selection:text-white`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-bh-navy focus:px-4 focus:py-2 focus:font-bh-label focus:text-white"
      >
        Skip to content
      </a>
      <BoostHerHeader />
      <main id="main" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <BoostHerFooter />
      <ScrollBar />
    </div>
  );
}
