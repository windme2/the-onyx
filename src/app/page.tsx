import Image from "next/image";
import Link from "next/link";
import { FaqAccordion } from "@/components/faq-accordion";
import { FloorAtmosphere } from "@/components/floor-atmosphere";
import { ParallaxMedia, ParallaxOffset } from "@/components/parallax";
import { QuickBook } from "@/components/quick-book";
import { Reveal } from "@/components/reveal";
import { SunsetPanel } from "@/components/sunset-panel";
import { SwipeRow } from "@/components/swipe-row";
import {
  experiences,
  homeFaqs,
  inSentence,
  recommendedSeatings,
  thb,
  unsplash,
  zones,
  type Experience,
} from "@/lib/data";

const exploreCards = [
  {
    eyebrow: "Levels 60–62",
    title: "Rooms & rooftop views",
    body: "Explore the River Salon, dining rooms and Sky Deck, grouped by floor.",
    href: "/spaces",
    cta: "Explore the floors",
    image: unsplash("1578474846511-04ba529f0b88", 1200),
    imageAlt: "Candlelit tables inside a glass-walled high-rise dining room",
  },
  {
    eyebrow: "6 to 180 guests",
    title: "Private dining & events",
    body: "Host 6–14 in The Orchid corner suite, reserve the Level 60 River Salon, or take over the entire floor for celebrations.",
    href: "/events",
    cta: "Plan a private event",
    image: unsplash("1519167758481-83f550bb49b3", 1200),
    imageAlt: "Private banquet tables set under warm crystal lighting",
  },
  {
    eyebrow: "Location & etiquette",
    title: "Plan your visit",
    body: "Express lift access, three hours of complimentary valet parking, Sathorn Pier boat links, dress code and policies.",
    href: "/visit",
    cta: "Read the guest guide",
    image: unsplash("1559339352-11d035aa65de", 1200),
    imageAlt: "Open-air riverside dining terrace looking out over the water at dusk",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero with subtle parallax river backdrop & pill action buttons */}
      {/* Pulled up under the clear home header, so the photo runs to the top of the screen */}
      <section className="relative isolate -mt-[var(--site-header-height)] overflow-hidden">
        <ParallaxMedia className="absolute inset-0 -z-10" strength={34}>
          <Image
            src="/onyx-river-dining.webp"
            alt="A candlelit table for two by floor-to-ceiling windows overlooking a bend in the Chao Phraya at dusk"
            fill
            preload
            sizes="100vw"
            className="skyline-in object-cover object-[77%_56%] md:object-[62%_57%]"
          />
        </ParallaxMedia>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-b from-night/85 via-night/35 to-night/75 md:from-night/20 md:via-transparent md:to-night/80"
        />
        {/* Keeps the clear header's links legible over the brightest part of the photo */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[calc(var(--site-header-height)+4rem)] bg-linear-to-b from-night/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 hidden bg-linear-to-r from-night/75 via-night/35 to-transparent md:block"
        />

        <div className="relative mx-auto min-h-[calc(29rem+var(--site-header-height))] max-w-7xl px-5 pt-[calc(var(--site-header-height)+2.5rem)] pb-16 sm:px-8 sm:pt-[calc(var(--site-header-height)+3rem)] sm:pb-24 md:min-h-[calc(32rem+var(--site-header-height))] md:pt-[calc(var(--site-header-height)+3.5rem)] md:pb-28 lg:min-h-[calc(37rem+var(--site-header-height))] lg:pt-[calc(var(--site-header-height)+4rem)]">
          <p className="rise text-xs font-medium tracking-[0.16em] text-champagne uppercase sm:text-sm">
            Levels 60–62 · Chao Phraya River, Bangkok
          </p>
          <h1 className="rise-1 mt-4 max-w-[15ch] font-display text-[clamp(2.85rem,7vw,6.5rem)] leading-[1.02] font-normal tracking-[-0.018em] text-balance sm:mt-5">
            Dinner, sixty-one floors above the river.
          </h1>
          <p className="rise-2 mt-5 max-w-md text-base leading-relaxed text-pearl/90 sm:mt-6 sm:text-lg">
            Seven live buffet kitchens, an eight-course tasting menu by Chef Laila Okafor and open-air cocktails above
            the bend of the Chao Phraya.
          </p>
          <div className="rise-3 mt-8 flex items-center gap-2.5 sm:gap-3.5">
            <Link
              href="/experiences"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-pearl px-4 py-3 text-sm whitespace-nowrap sm:px-6 font-medium text-night shadow-lg transition-all duration-200 hover:bg-pearl-2 active:scale-[0.98]"
            >
              Explore dining
            </Link>
            <Link
              href="/menu"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/35 bg-night/45 px-4 py-3 text-sm whitespace-nowrap sm:px-6 font-medium text-pearl backdrop-blur-sm transition-all duration-200 hover:border-pearl hover:bg-night/65 active:scale-[0.98]"
            >
              Browse <span className="hidden min-[375px]:inline">&nbsp;seasonal&nbsp;</span>
              <span className="min-[375px]:hidden">&nbsp;</span>menus
            </Link>
          </div>
        </div>
      </section>

      {/* Instant live availability & booking widget */}
      <div className="relative mx-auto -mt-6 max-w-7xl px-4 sm:-mt-10 sm:px-8 lg:-mt-12">
        <QuickBook />
      </div>

      {/* Editorial overview of the three dining concepts */}
      <section className="py-18 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col gap-4 border-t border-pearl/15 pt-8 md:flex-row md:flex-wrap md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="eyebrow-line text-xs font-medium tracking-[0.14em] text-champagne uppercase">Three ways to dine</p>
              <h2 className="mt-2 font-display text-3xl leading-tight text-balance sm:text-5xl">An evening at The Onyx</h2>
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-0 text-sm sm:gap-x-6">
              <Link
                href="/experiences"
                className="inline-flex min-h-11 items-center font-medium text-champagne underline-offset-4 hover:underline"
              >
                Full guide &amp; live stations
              </Link>
              <Link
                href="/menu"
                className="inline-flex min-h-11 items-center text-pearl/80 underline-offset-4 hover:text-pearl hover:underline"
              >
                View all menus
              </Link>
            </div>
          </div>

          <SwipeRow
            label="Three ways to dine"
            until="lg"
            className="mt-8 lg:mt-10"
            items={experiences.map((experience, idx) => ({
              key: experience.id,
              node: (
                <Reveal delay={idx * 90} className="flex min-w-0 flex-1">
                  <ParallaxOffset direction={idx === 1 ? "down" : "up"} className="flex flex-1">
                    <ExperienceSummaryCard experience={experience} />
                  </ParallaxOffset>
                </Reveal>
              ),
            }))}
          />
        </div>
      </section>

      {/* Interactive multi-floor backdrop switcher (Levels 60, 61 & 62) */}
      <FloorAtmosphere />

      {/* Chef & Philosophy (Brand identity on Home) */}
      <section className="border-b border-pearl/10 bg-pearl text-night">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-18 sm:py-24 md:grid-cols-[0.95fr_1.05fr] lg:gap-20 lg:px-8">
          <div className="relative aspect-[4/4.4] overflow-hidden rounded-2xl shadow-xl">
            <ParallaxMedia className="h-full w-full" strength={26}>
              <Image
                src={unsplash("1551218808-94e220e084d2")}
                alt="Chef Laila Okafor finely chopping fresh Thai herbs on a prep board"
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </ParallaxMedia>
          </div>

          <Reveal delay={80}>
            <div>
              <p className="eyebrow-line text-xs font-semibold tracking-[0.14em] text-night/55 uppercase">The kitchen</p>
              <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Chef Laila Okafor</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-night/75">
              Trained in Lyon and Copenhagen before moving to Bangkok in 2019, Laila works directly with twelve Thai
              farms and small-boat fishing families — writing the eight-course menu around each week’s harvest while
              running live a-la-minute stations across the dining floor.
            </p>
            <figure className="mt-8 max-w-lg border-l-2 border-night/30 pl-6">
              <blockquote className="font-display text-2xl leading-snug italic">
                “The view gets you through the door. The cooking is the reason to book again.”
              </blockquote>
              <figcaption className="mt-2.5 text-sm text-night/60">Bangkok Table magazine, 2026</figcaption>
            </figure>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/menu?tab=tasting"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-night px-7 py-3 text-sm font-medium text-pearl transition-colors hover:bg-night-3"
              >
                Read the tasting menu
              </Link>
              <Link
                href="/experiences"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-night/25 px-7 py-3 text-sm font-medium text-night transition-colors hover:border-night"
              >
                See the live buffet kitchens
              </Link>
            </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Golden-hour river parallax band */}
      <section className="relative isolate overflow-hidden">
        <ParallaxMedia className="absolute inset-0 -z-10" strength={42}>
          <Image
            src={unsplash("1583417319070-4a69db38a482", 2400)}
            alt="Towers along the Chao Phraya river glowing gold at sunset"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </ParallaxMedia>
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-night/92 via-night/60 to-night/35" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:py-32 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-20 lg:px-8 xl:grid-cols-[1fr_minmax(0,30rem)]">
          <Reveal className="max-w-lg">
            <p className="eyebrow-line text-xs font-medium tracking-[0.16em] text-amber uppercase">17:50 – 18:20 year-round</p>
            <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Book 17:30 for the sunset</h2>
            <p className="mt-5 text-lg leading-relaxed text-pearl/85">
              Every table faces the western river bend or the Silom skyline. Slots that catch golden hour are marked{" "}
              <span className="text-amber">Sunset</span> when you book, and they fill first.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/reserve?time=17:30"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-champagne px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
              >
                Find a sunset table
              </Link>
              <Link
                href="/spaces"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/35 bg-night/35 px-7 py-3 text-sm text-pearl backdrop-blur-xs transition-colors hover:border-pearl"
              >
                Rooms &amp; rooftop guide
              </Link>
            </div>
          </Reveal>

          <div className="hidden md:block">
            <SunsetPanel />
          </div>
        </div>
      </section>

      {/* Dedicated gateway cards to the separated pages */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow-line text-xs font-medium tracking-[0.14em] text-champagne uppercase">Plan ahead</p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              Everything else for your evening
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-mist">
              Compare room capacities, enquire about private celebrations on Level 60 or check arrival details from BTS
              Saphan Taksin and Sathorn Pier.
            </p>
          </div>

          <SwipeRow
            label="Plan ahead"
            until="md"
            className="mt-12"
            items={exploreCards.map((card, idx) => ({
              key: card.href,
              node: (
                <Reveal delay={idx * 90} className="flex min-w-0 flex-1">
                  <Link
                    href={card.href}
                    className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-pearl/15 bg-night-2 transition-all duration-300 hover:-translate-y-1 hover:border-champagne/50 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={card.image}
                        alt={card.imageAlt}
                        fill
                        sizes="(max-width: 768px) 84vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-night/75 px-3 py-1 text-xs text-pearl/90 backdrop-blur-xs">
                        {card.eyebrow}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-2xl transition-colors group-hover:text-champagne">{card.title}</h3>
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-pearl/75">{card.body}</p>
                      <span className="mt-5 inline-flex items-center text-sm font-medium text-champagne underline-offset-4 group-hover:underline">
                        {card.cta}
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ),
            }))}
          />
        </div>
      </section>

      {/* Compact pre-footer FAQ band */}
      <section className="bg-pearl text-night">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-18 sm:py-22 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-8">
          <div>
            <p className="eyebrow-line text-xs font-semibold tracking-[0.14em] text-night/55 uppercase">Quick answers</p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Before you book</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-night/75">
              Everything guests most often ask before heading up to Levels 60–62 — from our smart-casual dress code and
              automatic indoor rain backup for terrace tables to complimentary three-hour valet parking, children’s
              pricing, dietary adaptations and online booking changes.
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-night/60">
              Running late or need a different time? Change it from Manage booking. Arrive via BTS Saphan Taksin
              (Exit 3) or Sathorn Pier.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/visit"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-night px-6 py-2.5 text-sm font-medium text-pearl transition-colors hover:bg-night-3"
              >
                Full guest guide &amp; directions
              </Link>
              <Link
                href="/reserve/manage"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-night/25 px-6 py-2.5 text-sm font-medium text-night transition-colors hover:border-night"
              >
                Manage a booking
              </Link>
            </div>
          </div>

          <FaqAccordion items={homeFaqs} />
        </div>
      </section>
    </>
  );
}

function ExperienceSummaryCard({ experience }: { experience: Experience }) {
  const pick = recommendedSeatings[experience.id];
  const seating = zones.find((zone) => zone.id === pick.zone)!;

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-pearl/15 bg-night-2 transition-all duration-300 hover:-translate-y-1 hover:border-champagne/40 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={experience.image}
          alt={experience.imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
        <p className="text-xs font-medium tracking-[0.12em] text-champagne uppercase">{experience.short}</p>
        <h3 className="mt-2 font-display text-2xl leading-snug sm:text-3xl">{pick.title}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-pearl/80">{experience.description}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-pearl/10 pt-4 text-sm">
          <div>
            <dt className="text-xs text-mist">Price</dt>
            <dd className="mt-1">
              {experience.price.adult ? (
                <>
                  <span className="font-semibold text-pearl tabular-nums">{thb(experience.price.adult)}</span>{" "}
                  <span className="text-mist">{experience.price.label}</span>
                  {experience.price.weekend && (
                    <span className="block text-xs text-mist">{thb(experience.price.weekend)} Fri–Sun</span>
                  )}
                </>
              ) : (
                <span className="text-pearl">{experience.price.label}</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-mist">Suggested slot</dt>
            <dd className="mt-1 tabular-nums">
              {pick.time} · {seating.short}
              <span className="block text-xs text-mist">{experience.duration}</span>
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
          <Link
            href={`/reserve?experience=${experience.id}&zone=${pick.zone}&time=${pick.time}`}
            className="inline-flex min-h-11 items-center rounded-full bg-champagne px-5 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
          >
            Book {inSentence(experience.short)}
          </Link>
          <Link
            href={`/experiences#${experience.id}`}
            className="inline-flex min-h-11 items-center text-sm text-pearl/75 underline-offset-4 hover:text-pearl hover:underline"
          >
            More details
          </Link>
        </div>
      </div>
    </article>
  );
}
