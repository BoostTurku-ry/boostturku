import Image from "next/image";
import Link from "next/link";
import { BhContainer, bhLabel } from "@/components/boosther/ui";
import { boostHer, boostHerNav } from "@/content/boosther";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

export function BoostHerFooter() {
  return (
    <footer className="bg-bh-wine text-bh-blush">
      <BhContainer className="grid gap-10 border-b border-bh-blush/20 pt-14 pb-10 lg:grid-cols-[1fr_auto] lg:items-start">
        <div>
          <Image src="/images/boosther/logo-white.png" alt="BoostHer" width={720} height={292} className="h-auto w-44" />
          <p className="mt-5 max-w-[26em] text-bh-blush/80">Empowering women and minorities to become entrepreneurs.</p>
          <a href={`mailto:${boostHer.email}`} className="mt-4 inline-block underline decoration-bh-blush/40 underline-offset-4 hover:decoration-bh-blush">
            {boostHer.email}
          </a>
        </div>
        <nav aria-label="BoostHer footer" className="flex flex-wrap gap-x-7 gap-y-3">
          {[...boostHerNav, { label: "Instagram", href: boostHer.instagram }].map((item) => (
            <a
              key={item.href}
              href={item.href}
              {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={cn(bhLabel, "tracking-[0.08em] opacity-85 hover:opacity-100")}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </BhContainer>
      <BhContainer className="flex flex-col gap-2 py-6 font-bh-label text-[11.5px] tracking-[0.04em] text-bh-blush/65 sm:flex-row sm:justify-between">
        <p>
          BoostHer is a concept under{" "}
          <Link href="/" className="text-bh-blush underline decoration-bh-blush/40 underline-offset-4 hover:decoration-bh-blush">
            {site.name}
          </Link>
          .
        </p>
        <p>
          © {site.legalName} ·{" "}
          <Link href="/privacy" className="hover:text-bh-blush">
            Privacy
          </Link>
        </p>
      </BhContainer>
    </footer>
  );
}
