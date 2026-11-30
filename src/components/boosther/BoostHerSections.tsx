import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { BhContainer, Em, bhButton, bhHeading, bhLabel, bhSectionTitle } from "@/components/boosther/ui";
import { PORTRAIT_FOCUS } from "@/components/ui/Photo";
import {
  boostHer,
  boostHerAbout,
  boostHerFaq,
  boostHerHeroPhotos,
  boostHerMission,
  boostHerMoments,
  boostHerOffer,
  boostHerPartners,
  boostHerPhotos,
  boostHerQuote,
  boostHerTeam,
  boostHerWhy,
} from "@/content/boosther";
import { site } from "@/content/site";
import type { Photo } from "@/content/types";
import { formatDateTime } from "@/lib/dates";
import type { LumaEvent } from "@/lib/luma";
import { cn } from "@/lib/cn";

/** A square-cornered photo that fills its parent, on the brand gray while it loads. */
function BhPhoto({ photo, sizes, className, preload }: { photo: Photo; sizes: string; className?: string; preload?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden bg-bh-gray", className)}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} preload={preload} className="object-cover" style={{ objectPosition: photo.focus ?? "50% 40%" }} />
    </div>
  );
}

const section = "py-[4.5rem] sm:py-24 lg:py-32";

/** Rosa header: the headline beside three arch-framed photos over a dusty-rose disc. */
export function BoostHerHero() {
  // Arch heights step down from the middle; focus keeps faces inside the narrow frames.
  const arches = [
    { photo: boostHerHeroPhotos[0], shape: "aspect-[3/4.4]", delay: 0.1 },
    { photo: boostHerHeroPhotos[1], shape: "aspect-[3/5.2]", delay: 0 },
    { photo: boostHerHeroPhotos[2], shape: "aspect-[3/4]", delay: 0.2 },
  ];
  return (
    <section className="overflow-hidden bg-bh-rosa pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pb-24">
      <BhContainer className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <h1 className={cn("max-w-[13ch] text-[clamp(2.6rem,1.5rem+4.6vw,4.9rem)]", bhHeading, "leading-[1.04] tracking-[-0.025em]")}>
            {boostHer.title} <Em>{boostHer.accent}</Em>
          </h1>
          <p className="mt-6 max-w-[34em] text-lg text-bh-ink/75">{boostHer.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#join" className={bhButton("red")}>
              Join the community
            </a>
            <a href="#events" className={bhButton("ghost")}>
              Upcoming events
            </a>
          </div>
        </div>

        <div className="relative lg:col-span-6">
          {/* A flat dusty-rose disc behind the arches, like a low sun. */}
          <span aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[66%] -translate-1/2 rounded-full bg-bh-dusty" />
          <div className="relative mx-auto flex max-w-[36rem] items-end gap-3 sm:gap-4">
            {arches.map(({ photo, shape, delay }) => (
              <Reveal key={photo.src} delay={delay} y={18} className="flex-1">
                <div className={cn(shape, "relative overflow-hidden rounded-t-full rounded-b-3xl bg-bh-gray transition-transform duration-500 ease-out hover:-translate-y-2")}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    preload
                    sizes="(min-width: 1024px) 15vw, 30vw"
                    className="object-cover"
                    style={{ objectPosition: photo.focus ?? "50% 40%" }}
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </BhContainer>
    </section>
  );
}

/** The figures behind BoostHer. */
export function BoostHerWhy() {
  return (
    <section id="why" className={cn(section, "scroll-mt-16")}>
      <BhContainer>
        <h2 className={bhSectionTitle}>
          Why <Em>BoostHer?</Em>
        </h2>
        <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-8">
          {boostHerWhy.map((stat, i) => (
            <li key={stat.value}>
              <Reveal y={12} delay={i * 0.06} className="border-t-2 border-bh-ink pt-4">
                <p className="font-bh-display text-[clamp(2.4rem,1.9rem+2.4vw,3.6rem)] leading-none font-semibold tracking-[-0.02em] text-bh-accent">
                  {stat.value}
                  <span className="ml-0.5 align-[0.32em] text-[0.6em]">%</span>
                </p>
                <p className="mt-3 text-[0.98rem] leading-snug">{stat.label}</p>
                <p className={cn(bhLabel, "mt-3 text-[10px] font-medium tracking-[0.12em] text-bh-ink/70")}>{stat.source}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </BhContainer>
    </section>
  );
}

/** Rosa band: who we are, then mission and vision side by side. */
export function BoostHerAbout() {
  return (
    <section id="about" className={cn(section, "scroll-mt-16 bg-bh-rosa")}>
      <BhContainer>
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-center lg:gap-14">
          <Reveal y={12}>
            <BhPhoto photo={boostHerPhotos.brunchTable} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[3/2] lg:aspect-square" />
          </Reveal>
          <Reveal y={12} delay={0.08}>
            <h2 className={bhSectionTitle}>
              About <Em>us</Em>
            </h2>
            <p className="mt-6 max-w-[36em] font-bh-display text-[clamp(1.15rem,1rem+0.7vw,1.5rem)] leading-[1.45]">{boostHerAbout}</p>
          </Reveal>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 sm:gap-10">
          {boostHerMission.map((item, i) => (
            <Reveal key={item.title} y={12} delay={i * 0.06} className="border-t border-bh-ink/20 pt-5">
              <h3 className={cn(bhLabel, "text-bh-accent")}>{item.title}</h3>
              <p className="mt-3">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </BhContainer>
    </section>
  );
}

/** What BoostHer runs, as a numbered list beside a photo that stays in view. */
export function BoostHerOffer() {
  return (
    <section id="what-we-do" className={cn(section, "scroll-mt-16")}>
      <BhContainer>
        <h2 className={bhSectionTitle}>
          Practical tools, real <Em>connections.</Em>
        </h2>
        <div className="mt-12 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-16">
          <BhPhoto photo={boostHerPhotos.panelTalk} sizes="(min-width: 1024px) 32vw, 100vw" className="aspect-[4/5] lg:sticky lg:top-28" />
          <ol className="border-b border-bh-ink/15">
            {boostHerOffer.map((item, i) => (
              <li key={item.title} className="border-t border-bh-ink/15">
                <Reveal y={10} delay={i * 0.05} className="grid grid-cols-[2.5rem_1fr] gap-2 py-7">
                  <span className={cn(bhLabel, "pt-2 tracking-[0.1em] text-bh-accent")}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className={cn("text-[1.55rem]", bhHeading)}>{item.title}</h3>
                    <p className="mt-2 text-bh-ink/75">{item.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </BhContainer>
    </section>
  );
}

function EventItem({ event }: { event: LumaEvent }) {
  const d = formatDateTime(event.start);
  return (
    <a href={event.url} target="_blank" rel="noopener noreferrer" className="group flex flex-col bg-bh-card transition-shadow duration-300 hover:shadow-[0_12px_32px_-16px_rgb(77_8_10/0.35)]">
      <div className="relative aspect-square overflow-hidden bg-bh-rosa">
        {event.cover && (
          <Image src={event.cover} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className={cn(bhLabel, "tracking-[0.14em] text-bh-accent")}>
          {d.weekday} {d.day} {d.month} · {d.time}
        </p>
        <h3 className={cn("mt-2 text-[1.45rem] text-balance", bhHeading)}>{event.title}</h3>
        {event.venue && <p className="mt-1.5 text-[0.95rem] text-bh-ink/70">{event.venue}</p>}
        <span className={cn(bhLabel, "mt-auto pt-5 tracking-[0.12em] group-hover:text-bh-accent")}>Register on lu.ma ↗</span>
      </div>
    </a>
  );
}

/** Upcoming BoostHer events from lu.ma, and the latest past ones. */
export function BoostHerEvents({ upcoming, past }: { upcoming: LumaEvent[]; past: LumaEvent[] }) {
  return (
    <section id="events" className={cn(section, "scroll-mt-16 bg-bh-beige")}>
      <BhContainer>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className={bhSectionTitle}>
              Come to the <Em>next one.</Em>
            </h2>
            <p className="mt-4 max-w-[34em] text-bh-ink/75">Workshops, brunches, founder talks and excursions. Free, and open to everyone who supports diversity in startups.</p>
          </div>
          <a href={site.links.luma} target="_blank" rel="noopener noreferrer" className={bhButton("ghost", "sm")}>
            Boost calendar ↗
          </a>
        </div>

        {/* With one or two upcoming events, the recent list sits beside them instead of leaving the row half empty. */}
        <div className={cn("mt-12 grid gap-x-5 gap-y-14", upcoming.length < 3 && past.length > 0 && "lg:grid-cols-3")}>
          {upcoming.length > 0 ? (
            <div className={cn("grid gap-5 sm:grid-cols-2", upcoming.length >= 3 ? "lg:grid-cols-3" : upcoming.length === 2 ? "lg:col-span-2" : "lg:grid-cols-1")}>
              {upcoming.map((event) => (
                <EventItem key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <p className="max-w-[34em] border-t border-bh-ink/15 pt-6">
              No BoostHer events are scheduled right now. Follow{" "}
              <a href={boostHer.instagram} target="_blank" rel="noopener noreferrer" className="underline decoration-bh-accent/50 underline-offset-4 hover:decoration-bh-accent">
                @boostherturku
              </a>{" "}
              to hear about the next one first.
            </p>
          )}

          {past.length > 0 && (
            <div className={cn(upcoming.length === 1 && "lg:col-span-2 lg:pl-8", upcoming.length === 0 && "lg:col-span-2")}>
              <h3 className={cn(bhLabel, "text-bh-ink/70")}>Recent events</h3>
              <ul className="mt-4 border-t border-bh-ink/15">
                {past.map((event) => {
                  const d = formatDateTime(event.start);
                  return (
                    <li key={event.id} className="border-b border-bh-ink/15">
                      <a href={event.url} target="_blank" rel="noopener noreferrer" className="group grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:items-baseline sm:gap-6">
                        <span className={cn(bhLabel, "tracking-[0.1em] text-bh-ink/60")}>
                          {d.day} {d.month} {d.year}
                        </span>
                        <span className="font-bh-display text-lg font-medium transition-colors group-hover:text-bh-accent">{event.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </BhContainer>
    </section>
  );
}

/** Event photos in a tight grid: wide and tall shots alternate. */
export function BoostHerMoments() {
  return (
    <section className={section} aria-labelledby="moments-title">
      <BhContainer>
        <h2 id="moments-title" className={cn("text-[clamp(1.6rem,1.3rem+1.2vw,2.2rem)]", bhHeading)}>
          Moments from our <Em>events</Em>
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-2 lg:grid-cols-4 lg:auto-rows-[190px] lg:gap-3">
          {boostHerMoments.map(({ photo, wide }, i) => (
            <Reveal key={photo.src} y={10} delay={(i % 3) * 0.05} className={cn("lg:row-span-2", wide && "col-span-2")}>
              <BhPhoto
                photo={photo}
                sizes={wide ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                className={cn("h-full", wide ? "aspect-[3/2] lg:aspect-auto" : "aspect-[4/5] lg:aspect-auto")}
              />
            </Reveal>
          ))}
        </div>
      </BhContainer>
    </section>
  );
}

export function BoostHerQuote() {
  return (
    <section className={cn(section, "bg-bh-wine text-bh-blush")}>
      <BhContainer>
        <Reveal y={12}>
          <blockquote className="max-w-[24ch] font-bh-display text-[clamp(1.7rem,1.1rem+2.6vw,3.1rem)] leading-[1.2] font-medium text-balance">
            {boostHerQuote.text} <Em tone="white">{boostHerQuote.accent}</Em>
          </blockquote>
        </Reveal>
      </BhContainer>
    </section>
  );
}

/** Gray band: who BoostHer is for, then the note that everyone is welcome. */
export function BoostHerAudience() {
  return (
    <section className={cn(section, "bg-bh-gray")}>
      <BhContainer className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
        <div>
          <Reveal y={12}>
            <h2 className={cn("max-w-[20ch] text-[clamp(1.8rem,1.4rem+2vw,2.8rem)]", bhHeading)}>
              You, if you&apos;ve ever thought <Em>&ldquo;what if I started something?&rdquo;</Em>
            </h2>
            <p className="mt-6 max-w-[38em] text-bh-ink/75">
              BoostHer is for women and minorities in Turku who are curious about entrepreneurship, startups and self-development. Whether you&apos;re a first-year
              student or already freelancing on the side, you belong here.
            </p>
          </Reveal>
          <Reveal y={12} delay={0.08} className="mt-12 border-t border-bh-ink/20 pt-8">
            <h3 className={cn("text-[clamp(1.8rem,1.3rem+2.2vw,2.9rem)]", bhHeading, "leading-[1.05]")}>
              Leadership has no <Em>gender.</Em>
            </h3>
            <p className="mt-4 max-w-[34em] text-bh-ink/75">
              Our events are open to everyone, men included. Most leadership roles are still held by men, often not because of experience, but because we picture
              leaders the way we&apos;ve always seen them.
            </p>
          </Reveal>
        </div>
        <Reveal y={12} delay={0.1}>
          <BhPhoto photo={boostHerPhotos.teamEvening} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5]" />
        </Reveal>
      </BhContainer>
    </section>
  );
}

/** The BoostHer team as portraits on rosa. */
export function BoostHerTeam() {
  return (
    <section id="team" className={cn(section, "scroll-mt-16 bg-bh-rosa")}>
      <BhContainer>
        <h2 className={bhSectionTitle}>
          The people behind <Em>BoostHer.</Em>
        </h2>
        <p className="mt-4 max-w-[34em] text-bh-ink/75">The team that plans the workshops, brunches and founder talks.</p>
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
          {boostHerTeam.map((person, i) => (
            <li key={person.name}>
              <Reveal y={12} delay={(i % 6) * 0.05}>
                <div className="relative aspect-[4/5] overflow-hidden bg-bh-gray">
                  {person.photo && (
                    <Image
                      src={person.photo}
                      alt={person.name}
                      fill
                      sizes="(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 48vw"
                      className="object-cover"
                      style={{ objectPosition: person.focus ?? PORTRAIT_FOCUS }}
                    />
                  )}
                </div>
                <p className={cn("mt-4 text-xl", bhHeading)}>{person.name}</p>
                <p className="mt-1 text-[0.93rem] leading-snug text-bh-ink/75">{person.role}</p>
                {person.linkedin && (
                  <a
                    href={person.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${person.name} on LinkedIn`}
                    className={cn(bhLabel, "mt-2 inline-block text-[10px] tracking-[0.12em] text-bh-accent hover:underline")}
                  >
                    LinkedIn ↗
                  </a>
                )}
              </Reveal>
            </li>
          ))}
        </ul>
      </BhContainer>
    </section>
  );
}

export function BoostHerFaq() {
  return (
    <section className={section}>
      <BhContainer className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <h2 className={bhSectionTitle}>
          Good to <Em>know</Em>
        </h2>
        <div className="border-b border-bh-ink/15">
          {boostHerFaq.map((item) => (
            <details key={item.question} className="group border-t border-bh-ink/15">
              <summary className="flex list-none items-center justify-between gap-6 py-5 font-bh-display text-xl font-medium [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden className="relative size-4 shrink-0">
                  <span className="absolute top-1/2 left-0 h-[1.5px] w-4 -translate-y-1/2 bg-bh-red" />
                  <span className="absolute top-1/2 left-0 h-[1.5px] w-4 -translate-y-1/2 rotate-90 bg-bh-red transition-transform duration-300 group-open:rotate-0" />
                </span>
              </summary>
              <p className="max-w-[38em] pb-6 text-bh-ink/75">{item.answer}</p>
            </details>
          ))}
        </div>
      </BhContainer>
    </section>
  );
}

/** Navy call to action. */
export function BoostHerJoin() {
  return (
    <section id="join" className={cn(section, "scroll-mt-16 bg-bh-navy text-white")}>
      <BhContainer>
        <Reveal y={12}>
          <h2 className={cn("max-w-[14ch] text-[clamp(2.2rem,1.5rem+3vw,3.8rem)]", bhHeading)}>
            Your idea deserves a <Em tone="rosa">boost.</Em>
          </h2>
          <p className="mt-5 max-w-[34em] text-white/80">
            Follow us for upcoming events, workshops and founder stories, and come say hi at the next one. Want to host a workshop or partner with us? Send us an
            email.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={boostHer.instagram} target="_blank" rel="noopener noreferrer" className={bhButton("white")}>
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-[1.2em]">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              Instagram
            </a>
            <a href={`mailto:${boostHer.email}`} className={bhButton("outlineLight")}>
              Email us
            </a>
          </div>
        </Reveal>
      </BhContainer>
    </section>
  );
}

/** Funders and partners. Every logo shares one height (scaled for padding in the artwork). */
export function BoostHerPartners() {
  return (
    <section className="py-12" aria-labelledby="partners-title">
      <BhContainer>
        <h2 id="partners-title" className={cn(bhLabel, "text-bh-ink/70")}>
          Supported by
        </h2>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-md bg-white py-3 sm:w-fit dark:px-5">
          {boostHerPartners.map((logo) => (
            <Image
              key={logo.src}
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              className="h-[calc(var(--h)*var(--s))] w-auto max-w-full [--h:3.25rem] lg:[--h:3.6rem]"
              style={{ "--s": logo.scale } as React.CSSProperties}
            />
          ))}
        </div>
      </BhContainer>
    </section>
  );
}
