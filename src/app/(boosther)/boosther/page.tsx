import type { Metadata } from "next";
import {
  BoostHerAbout,
  BoostHerAudience,
  BoostHerEvents,
  BoostHerFaq,
  BoostHerHero,
  BoostHerJoin,
  BoostHerMoments,
  BoostHerOffer,
  BoostHerPartners,
  BoostHerQuote,
  BoostHerTeam,
  BoostHerWhy,
} from "@/components/boosther/BoostHerSections";
import { boostHer, boostHerPhotos } from "@/content/boosther";
import { getPastEvents, getUpcomingEvents, type LumaEvent } from "@/lib/luma";

export const metadata: Metadata = {
  title: { absolute: "BoostHer — Women & minorities in entrepreneurship" },
  description: boostHer.intro,
  // Traced from the BoostHer logo artwork: the red "B" and the script "H".
  icons: {
    icon: [
      { url: "/images/boosther/favicon.svg", type: "image/svg+xml" },
      { url: "/images/boosther/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/boosther/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/images/boosther/apple-icon.png", sizes: "180x180" },
  },
  openGraph: {
    title: "BoostHer: Women & minorities in entrepreneurship",
    description: "Events, workshops and networking in Turku that lower the threshold for joining the startup community.",
    images: [boostHerPhotos.brunchTable.src],
  },
};

const isBoostHer = (e: LumaEvent) => boostHer.eventMatch.test(`${e.series ?? ""} ${e.title}`);

export default async function BoostHerPage() {
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents()]);

  return (
    <>
      <BoostHerHero />
      <BoostHerWhy />
      <BoostHerAbout />
      <BoostHerOffer />
      <BoostHerEvents upcoming={(upcoming ?? []).filter(isBoostHer)} past={past.filter(isBoostHer).slice(0, 5)} />
      <BoostHerMoments />
      <BoostHerQuote />
      <BoostHerAudience />
      <BoostHerTeam />
      <BoostHerFaq />
      <BoostHerJoin />
      <BoostHerPartners />
    </>
  );
}
