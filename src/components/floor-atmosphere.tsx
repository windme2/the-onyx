"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { floorAtmospheres, spaceSpecs, thb, zones } from "@/lib/data";

const floors = ([60, 61, 62] as const).map((level) => {
  const spaces = floorAtmospheres.filter((space) => space.level === level);
  return { level, spaces, backdrop: spaces[0] };
});

function subscribeToHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export function FloorAtmosphere({ asHero = false }: { asHero?: boolean }) {
  const id = useId();
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash, () => "");
  const [selection, setSelection] = useState<{ index: number; hash: string }>();
  const linkedSpace = asHero ? floorAtmospheres.find((space) => `#${space.id}` === hash) : undefined;
  const activeIndex = selection?.hash === hash
    ? selection.index
    : floors.findIndex(({ level }) => level === (linkedSpace?.level ?? 61));
  const { level, spaces, backdrop } = floors[activeIndex];
  const HeadingTag = asHero ? "h1" : "h2";

  useEffect(() => {
    if (linkedSpace && selection?.hash !== hash) {
      document.getElementById(linkedSpace.id)?.scrollIntoView();
    }
  }, [hash, linkedSpace, selection]);

  return (
    <section
      aria-label="Spaces across Levels 60 to 62"
      className="relative isolate overflow-hidden border-y border-pearl/12"
    >
      {floors.map(({ level: floorLevel, backdrop: space }) => (
        <div
          key={floorLevel}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-20 transition-opacity duration-700 ease-out ${level === floorLevel ? "opacity-100" : "opacity-0"}`}
        >
          <Image
            src={space.image}
            alt=""
            fill
            preload={asHero && floorLevel === 61}
            sizes="100vw"
            className="object-cover"
          />
          <div className={`absolute inset-0 bg-linear-to-br ${space.backdropTint}`} />
        </div>
      ))}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-28 right-1/6 -z-10 h-[28rem] w-[28rem] rounded-full blur-3xl transition-colors duration-700 ${backdrop.ambientGlow}`}
      />

      <div className={`mx-auto max-w-7xl px-5 lg:px-8 ${asHero ? "pt-14 pb-16 sm:pt-20 sm:pb-22" : "py-18 sm:py-26"}`}>
        <HeadingTag className={`max-w-2xl font-display leading-[1.05] text-balance ${asHero ? "text-5xl sm:text-6xl lg:text-7xl" : "text-4xl sm:text-5xl"}`}>
          {asHero ? "Rooms & rooftop across Levels 60–62" : "Explore the floors"}
        </HeadingTag>

        <div
          role="tablist"
          aria-label="Choose a floor"
          onKeyDown={(event) => {
            const last = floors.length - 1;
            const nextIndex = ({
              ArrowLeft: (activeIndex + last) % floors.length,
              ArrowRight: (activeIndex + 1) % floors.length,
              Home: 0,
              End: last,
            } as Partial<Record<string, number>>)[event.key];
            if (nextIndex === undefined) return;
            event.preventDefault();
            setSelection({ index: nextIndex, hash });
            document.getElementById(`${id}-tab-${floors[nextIndex].level}`)?.focus();
          }}
          className="mt-6 grid max-w-md grid-cols-3 gap-2 sm:gap-3"
        >
          {floors.map(({ level: floorLevel }, index) => {
            const selected = floorLevel === level;
            return (
              <button
                key={floorLevel}
                id={`${id}-tab-${floorLevel}`}
                type="button"
                role="tab"
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                onClick={() => setSelection({ index, hash })}
                className={`min-h-11 rounded-full border px-3 py-2 text-sm font-medium transition-colors sm:px-5 ${
                  selected
                    ? "border-champagne bg-champagne text-night"
                    : "border-pearl/25 bg-night/60 text-pearl hover:border-pearl/60"
                }`}
              >
                Level {floorLevel}
              </button>
            );
          })}
        </div>

        <div
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${level}`}
          tabIndex={0}
          className={`mt-6 grid gap-4 ${spaces.length > 1 ? "md:grid-cols-3" : ""}`}
        >
          {spaces.map((space) => {
            const zone = asHero ? zones.find(({ id }) => id === space.id) : undefined;
            const spec = zone && spaceSpecs[zone.id];

            return (
              <article
                key={space.id}
                id={asHero ? space.id : undefined}
                className={`scroll-mt-24 overflow-hidden rounded-2xl border border-pearl/18 bg-night/80 shadow-xl ${spaces.length === 1 ? "md:grid md:grid-cols-[2fr_3fr]" : "flex flex-col"}`}
              >
                <div className={`relative aspect-[16/10] overflow-hidden ${spaces.length === 1 ? "md:aspect-auto" : ""}`}>
                  <Image
                    src={space.image}
                    alt={space.imageAlt}
                    fill
                    sizes={spaces.length === 1 ? "(max-width: 767px) 100vw, 40vw" : "(max-width: 767px) 100vw, 33vw"}
                    className="object-cover"
                  />
                  <span className={`absolute top-3 left-3 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${space.accentPill}`}>
                    {space.moodLabel}
                  </span>
                </div>

                <div className="flex grow flex-col p-5 sm:p-6">
                  <h3 className="font-display text-2xl leading-tight sm:text-3xl">{space.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-pearl/85">{space.description}</p>

                  <dl className="mt-4 grid gap-3 border-t border-pearl/12 pt-4 text-sm">
                    <div>
                      <dt className="text-xs text-mist">Menus served</dt>
                      <dd className="mt-1 text-pearl/95">{space.menus}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-mist">Capacity</dt>
                      <dd className="mt-1 text-pearl/95">{space.capacity}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-mist">Setting</dt>
                      <dd className="mt-1 text-pearl/95">{space.climate}</dd>
                    </div>
                    {spec && (
                      <>
                        <div>
                          <dt className="text-xs text-mist">View</dt>
                          <dd className="mt-1 text-pearl/95">{spec.orientation}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-mist">Best suited for</dt>
                          <dd className="mt-1 text-pearl/95">{spec.bestFor}</dd>
                        </div>
                      </>
                    )}
                  </dl>

                  {zone?.minimumSpend && zone.depositRate ? (
                    <p className="mt-4 text-sm text-champagne">
                      {Math.round(zone.depositRate * 100)}% deposit on the {thb(zone.minimumSpend)} minimum spend.
                    </p>
                  ) : null}
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <Link
                      href={space.primaryHref}
                      className="inline-flex min-h-11 items-center rounded-full bg-champagne px-4 py-2 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
                    >
                      {space.primaryLabel}
                    </Link>
                    {!(asHero && space.secondaryHref.startsWith("/spaces#")) && (
                      <Link
                        href={space.secondaryHref}
                        className="inline-flex min-h-11 items-center rounded-full border border-pearl/30 px-4 py-2 text-sm text-pearl transition-colors hover:border-pearl"
                      >
                        {space.secondaryLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
