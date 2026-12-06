import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EventEnquiryForm } from "@/components/event-enquiry-form";
import { ParallaxMedia, ParallaxOffset } from "@/components/parallax";
import { Reveal } from "@/components/reveal";
import {
  eventOccasionPackages,
  eventVenues,
  restaurant,
  unsplash,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Private Events",
  description: `Host private dinners for 6–14 in The Orchid corner suite, cocktail receptions in the Level 60 River Salon or full-floor buyouts up to 180 guests at ${restaurant.name}.`,
};

export default function PrivateEventsPage() {
  return (
    <>
      {/* Hero with subtle parallax */}
      <section className="relative isolate overflow-hidden border-b border-pearl/10">
        <ParallaxMedia className="absolute inset-0 -z-10" strength={34}>
          <Image
            src={unsplash("1519167758481-83f550bb49b3", 2200)}
            alt="A private banquet room set with round tables and candlelight overlooking the city"
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
        </ParallaxMedia>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/85 via-night/70 to-night" />

        <div className="mx-auto max-w-7xl px-5 pt-16 pb-16 sm:pt-24 sm:pb-20 lg:px-8">
          <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">
            Levels 60 – 62 · 6 to 180 guests
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Private dining above the Chao Phraya.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pearl/85">
            From an intimate teak table for eight in The Orchid corner suite to closing the entire floor for a milestone
            celebration or wedding reception.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#enquiry"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-champagne px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
            >
              Request an event proposal
            </a>
            <Link
              href="/reserve?zone=vip&adults=8"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/30 px-7 py-3 text-sm text-pearl transition-colors hover:border-pearl"
            >
              Book The Orchid online (6–14)
            </Link>
          </div>
        </div>
      </section>

      {/* Three private venue tiers */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">Three scales of hosting</p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Choose your private floor or suite</h2>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {eventVenues.map((venue, idx) => (
              <Reveal key={venue.id} delay={idx * 90}>
                <ParallaxOffset direction={idx === 1 ? "down" : "up"}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-pearl/15 bg-night-2 transition-all duration-300 hover:-translate-y-1 hover:border-champagne/40 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={venue.image}
                        alt={venue.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-night/80 px-3 py-1 text-xs text-pearl backdrop-blur-xs">
                        {venue.level}
                      </span>
                    </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl sm:text-3xl">{venue.name}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-pearl/80">{venue.summary}</p>

                    <dl className="mt-6 space-y-2 border-t border-pearl/10 pt-4 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-mist">Seated dining</dt>
                        <dd className="font-medium text-pearl">{venue.seated}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-mist">Standing reception</dt>
                        <dd className="text-pearl/85">{venue.standing}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-mist">Minimum spend</dt>
                        <dd className="font-medium text-champagne">{venue.minimum}</dd>
                      </div>
                    </dl>

                    <div className="mt-6 pt-2">
                      {venue.directReserveHref ? (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <Link
                            href={venue.directReserveHref}
                            className="inline-flex min-h-11 items-center rounded-full bg-champagne px-5 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
                          >
                            Reserve online
                          </Link>
                          <a
                            href="#enquiry"
                            className="inline-flex min-h-11 items-center text-sm text-pearl/75 underline-offset-4 hover:text-pearl hover:underline"
                          >
                            Bespoke setup
                          </a>
                        </div>
                      ) : (
                        <a
                          href="#enquiry"
                          className="inline-flex min-h-11 items-center text-sm font-medium text-champagne underline-offset-4 hover:underline"
                        >
                          Enquire for dates &amp; floor plan
                        </a>
                      )}
                    </div>
                  </div>
                </article>
                </ParallaxOffset>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Tailored packages */}
      <section className="bg-pearl text-night">
        <div className="mx-auto max-w-7xl px-5 py-18 sm:py-24 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-night/55 uppercase">Included coordination</p>
          <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Tailored around the occasion</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {eventOccasionPackages.map((pkg) => (
              <div key={pkg.title} className="border-t border-night/20 pt-5">
                <h3 className="font-display text-2xl">{pkg.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-night/75">{pkg.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Online Event Enquiry Form */}
      <section id="enquiry" className="scroll-mt-24 py-18 sm:py-26">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-8">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">Events desk</p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Tell us about your evening</h2>
            <p className="mt-4 text-base leading-relaxed text-pearl/80">
              Choose a space, date and guest count to see how a private event enquiry would look.
            </p>

            <dl className="mt-8 space-y-4 border-t border-pearl/10 pt-6 text-sm">
              <div>
                <dt className="text-xs text-mist">Direct events line</dt>
                <dd className="mt-1 text-base text-pearl">
                  <a href={restaurant.phoneHref} className="hover:text-champagne">
                    {restaurant.phone}
                  </a>{" "}
                  <span className="text-mist">(11:00 – 21:00 daily)</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Email &amp; LINE</dt>
                <dd className="mt-1 text-pearl/90">
                  <a href={`mailto:${restaurant.email}`} className="text-champagne underline-offset-4 hover:underline">
                    {restaurant.email}
                  </a>{" "}
                  · LINE {restaurant.line}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Deposits &amp; changes</dt>
                <dd className="mt-1 leading-relaxed text-mist">
                  A 30% deposit confirms private rooms and floor buyouts, refundable or transferable up to 48 hours
                  ahead for The Orchid room (14 days for full-floor buyouts).
                </dd>
              </div>
            </dl>
          </div>

          <EventEnquiryForm />
        </div>
      </section>
    </>
  );
}
