import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ParallaxMedia } from "@/components/parallax";
import { Reveal } from "@/components/reveal";
import {
  gettingHere,
  goodToKnow,
  restaurant,
  unsplash,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Visit",
  description: `Directions to ${restaurant.name} ${restaurant.floor} on Charoen Krung Road from BTS Saphan Taksin and Sathorn Pier, complimentary valet parking, opening hours, dress code and guest policies.`,
};

export default function VisitPage() {
  return (
    <>
      {/* Editorial hero with subtle parallax */}
      <section className="relative isolate overflow-hidden border-b border-pearl/10">
        <ParallaxMedia className="absolute inset-0 -z-10" strength={34}>
          <Image
            src={unsplash("1583417319070-4a69db38a482", 2200)}
            alt="Charoen Krung riverside towers along the Chao Phraya at dusk"
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
        </ParallaxMedia>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/85 via-night/70 to-night" />

        <div className="mx-auto max-w-7xl px-5 pt-16 pb-16 sm:pt-24 sm:pb-20 lg:px-8">
          <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">
            Charoen Krung Road · Bang Rak, Bangkok
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Plan your visit to Level 61.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pearl/85">
            {restaurant.lift} Everything you need before arriving — river and rail connections, valet validation,
            evening hours and house etiquette.
          </p>
        </div>
      </section>

      {/* Address, Hours & Contact + Getting Here */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8">
          {/* Venue summary card */}
          <div className="rounded-2xl border border-pearl/15 bg-night-2 p-6 sm:p-8">
            <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">Location &amp; hours</p>
            <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
              {restaurant.name} · {restaurant.floor}
            </h2>

            <address className="mt-5 text-base leading-relaxed text-pearl/85 not-italic">
              {restaurant.address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <a
                href={restaurant.mapHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center rounded-full bg-champagne px-6 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
              >
                Open in Google Maps
              </a>
              <Link
                href="/reserve"
                className="inline-flex min-h-11 items-center rounded-full border border-pearl/25 px-6 text-sm text-pearl transition-colors hover:border-pearl"
              >
                Book a table
              </Link>
            </div>

            <dl className="mt-8 space-y-3.5 border-t border-pearl/10 pt-6 text-sm">
              {restaurant.hours.map((h) => (
                <div key={h.label} className="flex justify-between gap-4">
                  <dt className="text-mist">{h.label}</dt>
                  <dd className="font-medium text-pearl">{h.time}</dd>
                </div>
              ))}
            </dl>

            <dl className="mt-6 space-y-2.5 border-t border-pearl/10 pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-mist">Telephone</dt>
                <dd>
                  <a href={restaurant.phoneHref} className="text-pearl hover:text-champagne">
                    {restaurant.phone}
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-mist">Reservations email</dt>
                <dd>
                  <a href={`mailto:${restaurant.email}`} className="text-champagne underline-offset-4 hover:underline">
                    {restaurant.email}
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-mist">LINE concierge</dt>
                <dd className="text-pearl">{restaurant.line}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-pearl/10 pt-5">
              <Link
                href="/reserve/manage"
                className="text-sm font-medium text-champagne underline-offset-4 hover:underline"
              >
                Already booked? Manage or change your reservation
              </Link>
            </div>
          </div>

          {/* Getting here modes */}
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">Arrival</p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Getting to Riverfront Tower</h2>
            <p className="mt-4 text-base leading-relaxed text-mist">
              Bangkok traffic along Charoen Krung peaks around sunset. Arriving by Skytrain or river boat is often the
              calmest way to catch a 17:30 table.
            </p>

            <div className="mt-8 space-y-6">
              {gettingHere.map((item, idx) => (
                <Reveal key={item.mode} delay={idx * 70}>
                  <article
                    className="rounded-2xl border border-pearl/12 bg-night-2/60 p-5 transition-colors hover:border-champagne/35 sm:p-6"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl text-pearl">{item.mode}</h3>
                      <span className="text-xs font-medium text-champagne">{item.summary}</span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-pearl/80">{item.detail}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Before you come — moved cleanly from the old single-page homepage */}
      <section className="bg-pearl text-night">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-26 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-night/55 uppercase">House etiquette &amp; FAQ</p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Before you come</h2>
            <p className="mt-4 text-lg leading-relaxed text-night/75">
              Clear answers on dress code, children, Bangkok rain, allergies and changes — so there are no surprises at
              the lift desk.
            </p>
          </div>

          <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {goodToKnow.map((item) => (
              <div key={item.title} className="border-t border-night/15 pt-5">
                <dt className="font-display text-2xl">{item.title}</dt>
                <dd className="mt-2.5 text-sm leading-relaxed text-night/75">{item.body}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-night/15 bg-pearl-2/80 p-6 sm:p-8">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl">Ready for dinner above the river?</h3>
              <p className="mt-1 text-sm text-night/75">
                Live table availability is updated in real time across all four rooms.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/reserve"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-night px-7 py-3 text-sm font-medium text-pearl transition-colors hover:bg-night-3"
              >
                Book a table
              </Link>
              <Link
                href="/spaces"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-night/25 px-6 py-3 text-sm font-medium text-night transition-colors hover:border-night"
              >
                Compare dining spaces
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
