import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ParallaxMedia, ParallaxOffset } from "@/components/parallax";
import { Reveal } from "@/components/reveal";
import {
  buffetStations,
  eveningHighlights,
  eveningMoments,
  experiences,
  inSentence,
  menuLabel,
  recommendedSeatings,
  restaurant,
  thb,
  unsplash,
  zones,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Dining",
  description: `Explore the three nightly dining experiences at ${restaurant.name} ${restaurant.floor}: our seven-station sunset buffet, Chef Laila Okafor’s eight-course tasting menu and the open-air Sky Bar.`,
};

export default function ExperiencesPage() {
  return (
    <>
      {/* Editorial page hero with subtle parallax */}
      <section className="relative isolate overflow-hidden border-b border-pearl/10">
        <ParallaxMedia className="absolute inset-0 -z-10" strength={34}>
          <Image
            src={unsplash("1559339352-11d035aa65de", 2200)}
            alt="Lantern-lit riverside tables looking over the Chao Phraya at twilight"
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
        </ParallaxMedia>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/85 via-night/70 to-night" />

        <div className="mx-auto max-w-7xl px-5 pt-16 pb-16 sm:pt-24 sm:pb-20 lg:px-8">
          <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">
            Levels 61 &amp; 62 · Every evening
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Three ways the night unfolds.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pearl/85">
            Come for a two-and-a-half-hour feast across seven live stations, settle into Chef Laila Okafor’s seasonal
            tasting progression, or head straight up to Level 62 for cocktails in the river breeze.
          </p>

          {/* Progression of an evening */}
          <ol className="mt-12 grid gap-5 border-t border-pearl/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {eveningMoments.map((moment, idx) => (
              <Reveal key={moment.time} delay={idx * 70}>
                <li className="h-full rounded-xl border border-pearl/10 bg-night-2/75 p-4 backdrop-blur-xs transition-colors hover:border-champagne/35">
                  <p className="font-mono text-xs font-medium tracking-wider text-amber">{moment.time}</p>
                  <h2 className="mt-1.5 font-display text-xl">{moment.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-pearl/75">{moment.detail}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Deep-dive sections for each experience */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-16 px-5 sm:space-y-24 lg:px-8">
          {experiences.map((exp, index) => {
            const detail = eveningHighlights[exp.id];
            const pick = recommendedSeatings[exp.id];
            const availableZones = zones.filter((z) => z.serves.includes(exp.id));
            const reversed = index % 2 === 1;

            return (
              <article
                key={exp.id}
                id={exp.id}
                className="scroll-mt-24 grid items-center gap-8 border-b border-pearl/10 pb-16 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-14"
              >
                <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                  <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-pearl/15">
                    <ParallaxMedia className="h-full w-full" strength={28}>
                      <Image
                        src={exp.image}
                        alt={exp.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </ParallaxMedia>
                    <span className="absolute top-4 left-4 rounded-full bg-night/80 px-3.5 py-1 text-xs font-medium text-champagne backdrop-blur-xs">
                      {detail.eyebrow}
                    </span>
                  </div>
                </div>

                <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                  <p className="text-xs font-medium tracking-[0.14em] text-mist uppercase">{detail.schedule}</p>
                  <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{exp.name}</h2>
                  <p className="mt-4 text-base leading-relaxed text-pearl/85 sm:text-lg">{exp.description}</p>

                  <ul className="mt-6 space-y-2.5 text-sm text-pearl/80">
                    {detail.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-champagne" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-5 rounded-xl border border-pearl/10 bg-night-2 px-4 py-3 text-sm text-mist">
                    {detail.pairingNote}
                  </p>

                  <dl className="mt-6 grid gap-4 border-t border-pearl/10 pt-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-mist">Pricing</dt>
                      <dd className="mt-1">
                        {exp.price.adult ? (
                          <>
                            <span className="text-base font-semibold text-pearl tabular-nums">
                              {thb(exp.price.adult)}
                            </span>{" "}
                            <span className="text-mist">{exp.price.label}</span>
                            {exp.price.weekend && (
                              <span className="block text-mist">
                                {thb(exp.price.weekend)} Fri–Sun · {exp.price.child ? `${thb(exp.price.child)} ages 4–11` : ""}
                              </span>
                            )}
                            {!exp.price.weekend && exp.price.child && (
                              <span className="block text-mist">{thb(exp.price.child)} children’s menu</span>
                            )}
                          </>
                        ) : (
                          <span className="text-base font-medium text-pearl">{exp.price.label}</span>
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs text-mist">Served in</dt>
                      <dd className="mt-1 text-pearl/90">
                        {availableZones.map((z) => z.name).join(" · ")}
                        <span className="block text-xs text-mist">{exp.duration}</span>
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
                    <Link
                      href={`/reserve?experience=${exp.id}&zone=${pick.zone}&time=${pick.time}`}
                      className="inline-flex min-h-12 items-center justify-center rounded-full bg-champagne px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
                    >
                      Book {inSentence(exp.short)}
                    </Link>
                    <Link
                      href={`/menu?tab=${exp.id}`}
                      className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/25 px-6 py-3 text-sm text-pearl transition-colors hover:border-pearl"
                    >
                      {menuLabel(exp.short)}
                    </Link>
                    <Link
                      href="/spaces"
                      className="inline-flex min-h-11 items-center justify-self-start text-sm text-champagne underline-offset-4 hover:underline"
                    >
                      Compare rooms &amp; rooftop
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Full Buffet Stations Showcase (moved here from the old single-page homepage) */}
      <section className="bg-pearl text-night">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-night/55 uppercase">
                Inside the sunset buffet
              </p>
              <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
                The buffet, station by station
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-night/75">
                Chefs cook live at every counter — wagyu is carved as you step up, som tam is pounded to your spice
                level and chocolate fondant goes into the oven with your table tag. Nothing sits under a heat lamp for
                more than twenty minutes.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/menu?tab=buffet"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-night px-6 py-3 text-sm font-medium text-pearl transition-colors hover:bg-night-3"
              >
                Full buffet dish list
              </Link>
              <Link
                href="/reserve?experience=buffet"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-night/15 bg-champagne-2 px-6 py-3 text-sm font-semibold text-night transition-colors hover:bg-champagne"
              >
                Book the buffet
              </Link>
            </div>
          </div>

          <ul className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {buffetStations.map((station, idx) => (
              <li key={station.name}>
                <Reveal delay={(idx % 3) * 80}>
                  <ParallaxOffset direction={idx % 2 === 0 ? "up" : "down"}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-night/10 bg-pearl-2/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Image
                          src={station.image}
                          alt={station.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-night/80 px-3 py-1 text-xs text-pearl backdrop-blur-xs">
                          {station.cadence}
                        </span>
                      </div>
                      <div className="p-6">
                        <h3 className="font-display text-2xl">{station.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-night/75">{station.detail}</p>
                      </div>
                    </article>
                  </ParallaxOffset>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
