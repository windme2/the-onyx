"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { floorAtmospheres } from "@/lib/data";

const elevations = [
  { level: "62", label: "Sky Deck", matchIds: ["rooftop"] },
  { level: "61", label: "Main Dining & Suites", matchIds: ["outdoor", "indoor", "vip"] },
  { level: "60", label: "River Salon", matchIds: ["salon-60"] },
];

export function FloorAtmosphere({
  asHero = false,
}: {
  asHero?: boolean;
}) {
  const [activeId, setActiveId] = useState<string>("outdoor");
  const activeIndex = Math.max(
    0,
    floorAtmospheres.findIndex((item) => item.id === activeId),
  );
  const current = floorAtmospheres[activeIndex];
  const HeadingTag = asHero ? "h1" : "h2";

  return (
    <section
      aria-label="Spaces across Levels 60 to 62"
      className="relative isolate overflow-hidden border-y border-pearl/12"
    >
      {/* Crossfading full-bleed background photos + per-space ambient tint */}
      {floorAtmospheres.map((space, index) => {
        const isCurrent = space.id === current.id;
        return (
          <div
            key={space.id}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 -z-20 transition-opacity duration-700 ease-out ${
              isCurrent ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={space.image}
              alt=""
              fill
              preload={asHero && index === 1}
              sizes="100vw"
              className={`object-cover transition-transform duration-1000 ease-out ${
                isCurrent ? "scale-100" : "scale-[1.04]"
              }`}
            />
            <div className={`absolute inset-0 bg-linear-to-br ${space.backdropTint}`} />
          </div>
        );
      })}

      {/* Soft ambient radial light wash that shifts hue per floor/space */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-28 right-1/6 -z-10 h-[28rem] w-[28rem] rounded-full blur-3xl transition-colors duration-700 ${current.ambientGlow}`}
      />

      <div
        className={`mx-auto max-w-7xl px-5 lg:px-8 ${
          asHero ? "pt-14 pb-16 sm:pt-20 sm:pb-22" : "py-18 sm:py-26"
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">
              Three floors · Five atmospheres
            </p>
            <HeadingTag
              className={`mt-2.5 font-display leading-[1.05] text-balance ${
                asHero ? "text-5xl sm:text-6xl lg:text-7xl" : "text-4xl sm:text-5xl"
              }`}
            >
              {asHero ? "Rooms & rooftop across Levels 60–62." : "Step through each floor before you book"}
            </HeadingTag>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-pearl/85 sm:text-lg">
              Select a room or deck below — the backdrop and lighting shift with each space, from private banquets on
              Level 60 to open-air cocktails under the stars on Level 62.
            </p>
          </div>

          {/* Elevation stack badge */}
          <div
            aria-label="Tower floor elevation"
            className="hidden rounded-2xl border border-pearl/15 bg-night/60 px-4 py-3 backdrop-blur-md md:block"
          >
            <p className="text-[0.68rem] font-medium tracking-[0.14em] text-mist uppercase">Elevation</p>
            <ul className="mt-2 space-y-1.5 text-xs">
              {elevations.map((el) => {
                const isFloorActive = el.matchIds.includes(current.id);
                return (
                  <li key={el.level} className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex w-8 justify-center rounded px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold transition-colors ${
                        isFloorActive ? "bg-champagne text-night" : "bg-pearl/10 text-mist"
                      }`}
                    >
                      L{el.level}
                    </span>
                    <span className={isFloorActive ? "font-medium text-pearl" : "text-mist"}>
                      {el.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Interactive space selector tabs */}
        <div
          role="tablist"
          aria-label="Choose a floor or dining space"
          onKeyDown={(event) => {
            const last = floorAtmospheres.length - 1;
            const previous = activeIndex === 0 ? last : activeIndex - 1;
            const next = activeIndex === last ? 0 : activeIndex + 1;
            const navMap: Partial<Record<string, number>> = {
              ArrowLeft: previous,
              ArrowUp: previous,
              ArrowRight: next,
              ArrowDown: next,
              Home: 0,
              End: last,
            };
            const nextIdx = navMap[event.key];
            if (nextIdx === undefined) return;
            event.preventDefault();
            const target = floorAtmospheres[nextIdx];
            setActiveId(target.id);
            document.getElementById(`atmosphere-tab-${target.id}`)?.focus();
          }}
          className="mt-7 overflow-hidden rounded-2xl border border-pearl/15 bg-night/60 backdrop-blur-md sm:mt-8 sm:flex sm:flex-wrap sm:gap-2 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:backdrop-blur-none"
        >
          {/* Phones: an elevation stack, top floor first. Larger screens: one row of pills. */}
          {elevations.map((el) => {
            const floorActive = el.matchIds.includes(current.id);
            return (
              <div
                key={el.level}
                className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3 border-b border-pearl/10 px-3 py-2.5 last:border-b-0 sm:contents"
              >
                <span
                  aria-hidden="true"
                  className={`justify-self-start rounded px-1.5 py-0.5 font-mono text-xs font-semibold transition-colors sm:hidden ${
                    floorActive ? "bg-champagne text-night" : "bg-pearl/10 text-mist"
                  }`}
                >
                  L{el.level}
                </span>
                <div className="flex flex-wrap gap-2 sm:contents">
                  {floorAtmospheres
                    .filter((space) => el.matchIds.includes(space.id))
                    .map((space) => {
                      const selected = space.id === current.id;
                      return (
                        <button
                          key={space.id}
                          id={`atmosphere-tab-${space.id}`}
                          type="button"
                          role="tab"
                          tabIndex={selected ? 0 : -1}
                          aria-selected={selected}
                          aria-controls="atmosphere-stage-panel"
                          onClick={() => setActiveId(space.id)}
                          className={`min-h-11 shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all sm:px-5 ${
                            selected
                              ? "border-champagne bg-champagne text-night shadow-lg"
                              : "border-pearl/25 bg-night/55 text-pearl/85 backdrop-blur-sm hover:border-pearl/60 hover:text-pearl"
                          }`}
                        >
                          <span className="sm:hidden">{space.shortTab.split(" · ")[1] ?? space.shortTab}</span>
                          <span className="hidden sm:inline">{space.shortTab}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active space detail stage */}
        <div
          id="atmosphere-stage-panel"
          role="tabpanel"
          aria-labelledby={`atmosphere-tab-${current.id}`}
          className="mt-7 grid items-center gap-8 rounded-2xl border border-pearl/18 bg-night/65 p-5 shadow-2xl backdrop-blur-md sm:p-8 lg:grid-cols-12 lg:gap-10"
        >
          <div className="lg:col-span-5">
            <div className="relative aspect-[16/11] overflow-hidden rounded-xl border border-pearl/15">
              <Image
                key={current.id}
                src={current.image}
                alt={current.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="booking-times-enter object-cover"
              />
              <span
                className={`absolute top-3 left-3 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${current.accentPill}`}
              >
                {current.moodLabel}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">
              {current.floorBadge}
            </p>
            <h3 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{current.name}</h3>
            <p className="mt-3 text-sm leading-relaxed text-pearl/85 sm:text-base">{current.description}</p>

            <dl className="mt-5 grid gap-4 border-t border-pearl/12 pt-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-mist">Menus served</dt>
                <dd className="mt-1 text-pearl/95">{current.menus}</dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Capacity</dt>
                <dd className="mt-1 text-pearl/95">{current.capacity}</dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Setting</dt>
                <dd className="mt-1 text-pearl/95">{current.climate}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                href={current.primaryHref}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-champagne px-6 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
              >
                {current.primaryLabel}
              </Link>
              <Link
                href={asHero && current.secondaryHref.startsWith("/spaces#") ? current.secondaryHref.replace("/spaces", "") : current.secondaryHref}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/30 bg-night/40 px-6 py-3 text-sm text-pearl transition-colors hover:border-pearl"
              >
                {current.secondaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
