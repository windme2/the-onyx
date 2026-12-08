import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FloorAtmosphere } from "@/components/floor-atmosphere";
import { ParallaxMedia } from "@/components/parallax";
import {
  experiences,
  inSentence,
  restaurant,
  spaceSpecs,
  thb,
  zones,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Rooms & Rooftop",
  description: `Tour the dining rooms and rooftop across ${restaurant.floors} at ${restaurant.name}: the climate-controlled Glass Dining Room, Riverside Terrace, open-air Sky Deck and private suites.`,
};

export default function SpacesPage() {
  return (
    <>
      {/* Interactive multi-floor backdrop & lighting switcher */}
      <FloorAtmosphere asHero />

      {/* Detailed tour of all four zones */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-16 px-5 sm:space-y-24 lg:px-8">
          {zones.map((zone, idx) => {
            const spec = spaceSpecs[zone.id];
            const servedNames = zone.serves
              .map((id) => experiences.find((e) => e.id === id)!.name)
              .join(" · ");
            const defaultAdults = Math.max(2, zone.party[0]);
            const reserveHref = `/reserve?zone=${zone.id}&experience=${zone.serves[0]}&adults=${defaultAdults}`;
            const reversed = idx % 2 === 1;

            return (
              <article
                key={zone.id}
                id={zone.id}
                className="scroll-mt-24 grid items-center gap-8 border-b border-pearl/10 pb-16 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-14"
              >
                <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-pearl/15">
                    <ParallaxMedia className="h-full w-full" strength={28}>
                      <Image
                        src={zone.image}
                        alt={zone.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </ParallaxMedia>
                    <span className="absolute top-4 left-4 rounded-full bg-night/80 px-3.5 py-1 text-xs font-medium text-pearl backdrop-blur-xs">
                      {spec.level}
                    </span>
                  </div>
                </div>

                <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                  <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">{zone.short}</p>
                  <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{zone.name}</h2>
                  <p className="mt-4 text-base leading-relaxed text-pearl/85 sm:text-lg">{zone.description}</p>

                  <dl className="mt-6 grid gap-4 border-t border-pearl/10 pt-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-mist">Experiences served</dt>
                      <dd className="mt-1 text-pearl">{servedNames}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-mist">Table &amp; party capacity</dt>
                      <dd className="mt-1 text-pearl tabular-nums">
                        Parties of {zone.party[0]}–{zone.party[1]} · {zone.tables}{" "}
                        {zone.tables === 1 ? "private suite" : "tables"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-mist">View &amp; orientation</dt>
                      <dd className="mt-1 text-pearl/90">{spec.orientation}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-mist">Climate &amp; comfort</dt>
                      <dd className="mt-1 text-pearl/90">{spec.climate}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-mist">Best suited for</dt>
                      <dd className="mt-1 text-pearl/90">{spec.bestFor}</dd>
                    </div>
                  </dl>

                  {(zone.minimumSpend || zone.note) && (
                    <div className="mt-5 rounded-xl border border-champagne/30 bg-champagne/10 px-4 py-3 text-sm text-champagne">
                      {zone.minimumSpend && (
                        <p>
                          Minimum spend {thb(zone.minimumSpend)} net
                          {zone.depositRate ? ` (${Math.round(zone.depositRate * 100)}% deposit on booking)` : ""}.
                        </p>
                      )}
                      {zone.note && <p>{zone.note}</p>}
                    </div>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Link
                      href={reserveHref}
                      className="inline-flex min-h-12 items-center justify-center rounded-full bg-champagne px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
                    >
                      Book {inSentence(zone.name)}
                    </Link>
                    {zone.id === "vip" && (
                      <Link
                        href="/events#enquiry"
                        className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/25 px-6 py-3 text-sm text-pearl transition-colors hover:border-pearl"
                      >
                        Custom event enquiry
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Side-by-side comparison table */}
      <section className="border-t border-pearl/10 bg-night-2 py-18 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">At a glance</p>
            <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">Compare all four rooms</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Live remaining table counts appear automatically for each eligible room when you select your party size on
              the booking page.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-pearl/15 bg-night">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-pearl/15 text-xs tracking-wider text-mist uppercase">
                  <th className="px-5 py-4 font-medium">Space</th>
                  <th className="px-5 py-4 font-medium">Floor</th>
                  <th className="px-5 py-4 font-medium">Menus served</th>
                  <th className="px-5 py-4 font-medium">Party size</th>
                  <th className="px-5 py-4 font-medium">Setting</th>
                  <th className="px-5 py-4 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pearl/10">
                {zones.map((zone) => {
                  const spec = spaceSpecs[zone.id];
                  return (
                    <tr key={zone.id} className="align-top">
                      <td className="px-5 py-4 font-display text-lg text-pearl">{zone.name}</td>
                      <td className="px-5 py-4 text-pearl/80">{spec.level.split(" · ")[0]}</td>
                      <td className="px-5 py-4 text-pearl/85">
                        {zone.serves.map((s) => experiences.find((e) => e.id === s)!.short).join(", ")}
                      </td>
                      <td className="px-5 py-4 text-pearl tabular-nums">
                        {zone.party[0]}–{zone.party[1]} guests
                      </td>
                      <td className="px-5 py-4 text-pearl/80">{zone.short}</td>
                      <td className="px-5 py-4 text-mist">
                        {zone.minimumSpend
                          ? `Min. spend ${thb(zone.minimumSpend)}`
                          : (zone.note ?? "No minimum spend")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Rain guarantee & larger groups note */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-pearl/15 bg-night p-6">
              <h3 className="font-display text-2xl">Our monsoon-season promise</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-pearl/80">
                Every Riverside Terrace booking has a matching backup table held unbooked inside the Glass Dining Room.
                If rain rolls across the river mid-evening, our team moves your table seamlessly indoors.
              </p>
            </div>
            <div className="rounded-2xl border border-pearl/15 bg-night p-6">
              <h3 className="font-display text-2xl">Hosting more than 14 guests?</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-pearl/80">
                For celebrations of 15 to 120 guests, we open the private Level 60 River Salon or arrange a full-floor
                takeover of Level 61 and the Sky Deck.
              </p>
              <Link
                href="/events"
                className="mt-4 inline-block text-sm font-medium text-champagne underline-offset-4 hover:underline"
              >
                Explore private dining &amp; buyouts
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
