import { photos } from "./photos";
import type { FaqItem, Person, Photo } from "./types";

/**
 * BoostHer: Boost's concept for women and minorities in entrepreneurship.
 * Copy and photos come from the BoostHer team's own site (boosther-website), which
 * this page replaces, plus the team and FAQ from the old boosther.boostturku.com.
 */

export const boostHer = {
  title: "Create the things you wish",
  /** The last word of the title, set in red italic. */
  accent: "existed.",
  intro:
    "BoostHer promotes the participation of women and minorities in the startup ecosystem through events, workshops and networking opportunities.",
  instagram: "https://www.instagram.com/boostherturku/",
  email: "wilma@boostturku.com",
  /** Matches BoostHer events in the lu.ma calendar (by series or title). */
  eventMatch: /boosther|female founder|women in tech/i,
};

/** In-page sections, for the BoostHer header and footer. */
export const boostHerNav = [
  { label: "Why", href: "#why" },
  { label: "About", href: "#about" },
  { label: "What we do", href: "#what-we-do" },
  { label: "Events", href: "#events" },
];

const photo = (name: string, alt: string, width: number, height: number, focus?: string): Photo => ({
  src: `/images/boosther/photos/${name}.jpg`,
  alt,
  width,
  height,
  focus,
});

export const boostHerPhotos = {
  brunchTable: photo("brunch-table", "Guests laughing together at a long table set with pink napkins, flowers and candles at a BoostHer brunch", 1600, 1066, "30% 50%"),
  brunchConversation: photo("brunch-conversation", "Two women deep in conversation across a dinner table with flowers and candles", 1333, 2000, "50% 45%"),
  panelTalk: photo("panel-talk", "A founder speaking into a microphone during a panel talk, next to a BoostHer roll-up banner", 1333, 2000, "60% 55%"),
  loungeTalk: photo("lounge-talk", "Attendees on a sofa listening to a speaker during an evening event", 1600, 1066, "50% 50%"),
  changemakers: photo("changemakers", "Four smiling attendees wearing Change Maker badges, making heart shapes with their hands", 1125, 2000, "50% 40%"),
  teamBoostTees: photo("team-boost-tees", "Team members in Boost t-shirts checking the plan on a stairway during an event", 1333, 2000, "50% 45%"),
  teamEvening: photo("team-evening", "Seven women gathered around a small table at an evening event, smiling at the camera", 1386, 2000, "50% 50%"),
  wellness: photo("wellness-session", "A group sitting on yoga mats in a bright studio during a wellness session", 1600, 900, "50% 55%"),
  brunchBw: photo("brunch-bw", "Black and white photo of guests smiling and talking at a brunch table", 1600, 1066, "50% 40%"),
  audienceSteps: photo("audience-steps", "Students seated on wide stairs in a campus atrium, listening to a talk", 1333, 2000, "50% 60%"),
};

/** Three portrait shots for the arches in the page header (the middle one is tallest). */
export const boostHerHeroPhotos: Photo[] = [
  { ...boostHerPhotos.brunchConversation, focus: "35% 40%" },
  photos.boostHerHosts,
  { ...boostHerPhotos.changemakers, focus: "45% 35%" },
];

/** Why BoostHer exists: figures and their sources. */
export const boostHerWhy = [
  { value: "11", label: "of startups operating in Finland are founded by women", source: "Startup Genome, 2021" },
  { value: "81", label: "of founding teams have every member as a man", source: "Danske Bank, 2022" },
  { value: "103", label: "more likely to be an impact company when there's at least one female founder", source: "Danske Bank, 2023" },
  { value: "35", label: "more likely to outperform when leadership is gender-diverse", source: "McKinsey" },
];

export const boostHerAbout =
  "BoostHer is a concept under Boost Turku, promoting the participation of women and minorities in the startup ecosystem through events, workshops and networking opportunities. We provide practical tools for entrepreneurship and lower the threshold for joining the startup community.";

export const boostHerMission = [
  { title: "Mission", body: "To increase the representation of women and minorities in entrepreneurship and the startup ecosystem." },
  { title: "Vision", body: "A diverse and inclusive startup ecosystem where everyone has the opportunity to innovate and succeed." },
];

export const boostHerOffer = [
  { title: "Workshops", body: "Hands-on sessions where you work on your own idea, from defining your target market to building your first pitch." },
  { title: "Female Founder Brunch", body: "Honest conversations with founders who have been there. Connect, ask anything and leave with a plan." },
  { title: "Founder talks", body: "Entrepreneurs, investors and startup people share what really happens behind the scenes." },
  { title: "Networking", body: "Meet co-founders, mentors and peers across Turku's universities and startup scene." },
];

/**
 * Event moments for the gallery: new BoostHer shots and Boost's own BoostHer photos.
 * Order matters: on desktop the first row is wide + two tall, then two rows of wide pairs.
 */
export const boostHerMoments: { photo: Photo; wide: boolean }[] = [
  { photo: boostHerPhotos.loungeTalk, wide: true },
  { photo: boostHerPhotos.teamBoostTees, wide: false },
  { photo: boostHerPhotos.audienceSteps, wide: false },
  { photo: photos.boostHerCelebration, wide: true },
  { photo: photos.boostHerPanel, wide: true },
  { photo: boostHerPhotos.wellness, wide: true },
  { photo: boostHerPhotos.brunchBw, wide: true },
];

export const boostHerQuote = { text: "To inspire people, don't show them your super powers.", accent: "Show them theirs." };

/** Not shown for now: the team section comes back once the new team is set (BoostHerTeam renders it). */
export const boostHerTeam: Person[] = [
  { name: "Wilma", role: "Team Lead", photo: "/images/people/boosther/wilma.jpg", linkedin: "https://linkedin.com/in/wilma-tiainen/" },
  { name: "India", role: "KM & Mentoring Program Lead", photo: "/images/people/boosther/india.jpg", focus: "38% 30%", linkedin: "https://www.linkedin.com/in/india-claudino/" },
  { name: "Uruj", role: "Tech Lead", photo: "/images/people/boosther/uruj.jpg", linkedin: "https://www.linkedin.com/in/uruj-sarwar/" },
  { name: "Kia", role: "Volunteer Lead", photo: "/images/people/boosther/kia.jpg", focus: "60% 30%", linkedin: "https://www.linkedin.com/in/kiakauppila/" },
  { name: "Eeva", role: "Marketing Lead", photo: "/images/people/boosther/eeva.jpg", linkedin: "https://www.linkedin.com/in/eeva-timonen/" },
  { name: "Suvi", role: "Wellbeing Lead", photo: "/images/people/boosther/suvi.jpg", linkedin: "https://www.linkedin.com/in/suvi-pajunen-b68006374/" },
];

/** Logos on the "Supported by" strip; `scale` evens out the artwork's own padding. */
export const boostHerPartners = [
  { src: "/images/boosther/partners/eu-uni-turku-abo-akademi.png", alt: "Co-funded by the European Union, University of Turku, Åbo Akademi", width: 566, height: 85, scale: 1 },
  { src: "/images/boosther/partners/turku-amk-unicom.png", alt: "Turku AMK, UNICOM plus", width: 485, height: 85, scale: 1 },
  { src: "/images/boosther/partners/yksityisyrittajain-saatio.png", alt: "Yksityisyrittäjäin Säätiö", width: 414, height: 118, scale: 0.62 },
  { src: "/images/boosther/partners/boost-turku.png", alt: "Boost Turku", width: 636, height: 227, scale: 0.44 },
];

/** From the old boosther.boostturku.com. */
export const boostHerFaq: FaqItem[] = [
  {
    question: "Who can join BoostHer events?",
    answer:
      "Anyone interested in entrepreneurship and supporting diversity in startups is welcome. Our events are especially designed to encourage women and underrepresented groups to get involved in the startup community.",
  },
  {
    question: "What kind of events do you organise?",
    answer:
      "Workshops, networking events and excursions that give practical tools for entrepreneurship. Our goal is to lower the threshold for joining the startup community.",
  },
  {
    question: "How can I get involved?",
    answer: "Follow us on Instagram and come to our events. We're always happy to collaborate with new partners and participants.",
  },
  {
    question: "Where are BoostHer events held?",
    answer: "In Turku, Finland. Follow our social media and the Boost events calendar for the latest events and locations.",
  },
];
