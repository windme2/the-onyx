"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { allergens, experiences, menu, priceFor, thb, type AllergenId, type ExperienceId } from "@/lib/data";
import { useSearch } from "@/lib/use-client-values";

const allergenLabel = Object.fromEntries(allergens.map((a) => [a.id, a.label])) as Record<AllergenId, string>;

export function MenuBrowser() {
  const search = useSearch();
  const fromUrl = new URLSearchParams(search).get("tab") as ExperienceId | null;
  const [tabPick, setTab] = useState<ExperienceId | null>(null);
  const tab = tabPick ?? (fromUrl && experiences.some((e) => e.id === fromUrl) ? fromUrl : "buffet");

  const [avoid, setAvoid] = useState<AllergenId[]>([]);
  const [vegOnly, setVegOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const exp = experiences.find((e) => e.id === tab)!;
  const sections = useMemo(
    () =>
      menu
        .filter((s) => s.experience === tab)
        .map((s) => ({
          ...s,
          items: s.items.filter((i) => (!vegOnly || i.vegetarian) && !i.allergens.some((a) => avoid.includes(a))),
        })),
    [tab, avoid, vegOnly],
  );
  const total = menu.filter((s) => s.experience === tab).reduce((n, s) => n + s.items.length, 0);
  const shown = sections.reduce((n, s) => n + s.items.length, 0);
  const activeFilters = avoid.length + (vegOnly ? 1 : 0);
  const toggle = (id: AllergenId) => setAvoid((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  return (
    <>
      <div className="sticky top-[var(--site-header-height)] z-30 border-y border-pearl/10 bg-night/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-5 lg:px-8">
          <div className="grid min-w-0 flex-1 grid-cols-3 gap-0.5 sm:flex sm:gap-1"
            role="tablist" aria-label="Menus"
            onKeyDown={(event) => {
              const current = experiences.findIndex((item) => item.id === tab);
              const last = experiences.length - 1;
              const navigation: Partial<Record<string, number>> = {
                ArrowLeft: current === 0 ? last : current - 1,
                ArrowRight: current === last ? 0 : current + 1,
                Home: 0,
                End: last,
              };
              const nextIndex = navigation[event.key];
              if (nextIndex === undefined) return;
              event.preventDefault();
              const next = experiences[nextIndex].id;
              setTab(next);
              document.getElementById(`menu-tab-${next}`)?.focus();
            }}>
            {experiences.map((e) => (
              <button
                key={e.id}
                id={`menu-tab-${e.id}`}
                type="button"
                role="tab"
                tabIndex={e.id === tab ? 0 : -1}
                aria-selected={e.id === tab}
                aria-controls="menu-panel"
                aria-label={e.short}
                onClick={() => setTab(e.id)}
                className={`min-h-11 min-w-0 rounded-full px-1 py-2 text-xs leading-tight transition-colors sm:px-4 sm:text-sm ${
                  e.id === tab ? "bg-pearl text-night" : "text-pearl/70 hover:text-pearl"
                }`}
              >
                {e.id === "bar" ? e.short : (
                  <>
                    <span className="sm:hidden">{e.id === "buffet" ? "Buffet" : "Tasting"}</span>
                    <span className="hidden sm:inline">{e.short}</span>
                  </>
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            aria-controls="menu-filters"
            className={`min-h-11 shrink-0 rounded-full border px-2.5 py-2 text-xs sm:px-4 sm:text-sm ${
              activeFilters ? "border-champagne text-champagne" : "border-pearl/25"
            }`}
          >
            Dietary{activeFilters ? ` (${activeFilters})` : ""}
          </button>
        </div>

        {showFilters && (
          <div id="menu-filters" className="mx-auto max-h-[45dvh] max-w-7xl overflow-y-auto overscroll-contain px-5 pt-1 pb-5 lg:px-8">
            <fieldset>
              <legend className="text-sm text-mist">Hide dishes that contain</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {allergens.map((a) => {
                  const on = avoid.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(a.id)}
                      className={`min-h-11 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                        on ? "border-champagne bg-champagne text-night" : "border-pearl/20 text-pearl/80 hover:border-pearl/50"
                      }`}
                    >
                      {a.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={vegOnly}
                  onChange={(e) => setVegOnly(e.target.checked)}
                  className="size-4 accent-champagne"
                />
                Vegetarian only
              </label>
              {activeFilters > 0 && (
                <button
                  type="button"
                  className="text-sm text-champagne underline-offset-4 hover:underline"
                  onClick={() => {
                    setAvoid([]);
                    setVegOnly(false);
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div id="menu-panel" role="tabpanel" aria-labelledby={`menu-tab-${tab}`} tabIndex={0} className="mx-auto max-w-7xl px-5 py-9 sm:py-12 lg:px-8 lg:py-16">
        {/* What this menu costs and when it runs: the facts people check first */}
        <div className="flex flex-col gap-6 border-b border-pearl/10 pb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl sm:text-5xl">{exp.name}</h2>
            <p className="mt-3 leading-relaxed text-mist">{exp.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:shrink-0">
            <p className="text-sm text-mist">
              {exp.price.adult ? (
                <>
                  <span className="block font-display text-3xl text-champagne">{thb(priceFor(exp, null))}</span>
                  {exp.price.label}
                  {exp.price.weekend && <span className="block">{thb(exp.price.weekend)} Fri – Sun</span>}
                  {exp.price.child && <span className="block">{thb(exp.price.child)} ages 4–11</span>}
                </>
              ) : (
                <span className="font-display text-2xl text-champagne">{exp.price.label}</span>
              )}
            </p>
            <Link
              href={`/reserve?experience=${exp.id}`}
              className="inline-flex min-h-11 items-center rounded-full bg-champagne px-5 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
            >
              Book a table
            </Link>
          </div>
        </div>

        {shown < total && (
          <p className="mt-8 rounded-xl border border-champagne/40 bg-champagne/10 px-4 py-3 text-sm" role="status">
            {total - shown} of {total} dishes hidden by your filters. Please still tell your server about allergies.
          </p>
        )}

        {shown === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-3xl">No dishes match all of those filters</p>
            <p className="mx-auto mt-3 max-w-md text-mist">
              Remove a filter, or add your needs when you book and the chef will prepare something for you.
            </p>
          </div>
        ) : (
          sections.map((section) =>
            section.items.length === 0 ? null : (
              <section key={section.id} className="pt-14" aria-labelledby={`s-${section.id}`}>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 id={`s-${section.id}`} className="font-display text-3xl">
                    {section.name}
                  </h3>
                  {section.note && <p className="text-sm text-mist">{section.note}</p>}
                </div>

                {section.experience === "tasting" ? (
                  <ol className="mt-8 grid gap-x-16 md:grid-cols-2">
                    {section.items.map((item) => (
                      <li key={item.name} className="flex gap-3 border-t border-pearl/10 py-5 sm:gap-5 sm:py-6">
                        <span className="w-6 shrink-0 font-display text-xl text-champagne tabular-nums">
                          {menu.find((s) => s.id === section.id)!.items.indexOf(item) + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xl leading-snug">{item.name}</p>
                          <p className="mt-1 text-sm leading-relaxed text-pearl/65">{item.description}</p>
                          <Tags item={item} />
                        </div>
                        {item.image && (
                          <div className="relative size-14 shrink-0 overflow-hidden rounded-full sm:size-20">
                            <Image src={item.image} alt="" fill sizes="(max-width: 640px) 56px, 80px" className="object-cover" />
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    {section.items.map((item) => (
                      <li key={item.name}>
                        {item.image && (
                          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-cover"
                            />
                            {item.weekendOnly && (
                              <span className="absolute top-3 left-3 rounded-full bg-night/75 px-3 py-1 text-xs backdrop-blur">
                                Fri – Sun only
                              </span>
                            )}
                          </div>
                        )}
                        <div className="mt-4 flex items-baseline justify-between gap-4">
                          <h4 className="font-display text-2xl leading-tight">{item.name}</h4>
                          {item.price && <span className="shrink-0 text-champagne tabular-nums">{thb(item.price)}</span>}
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-pearl/65">{item.description}</p>
                        <Tags item={item} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ),
          )
        )}
      </div>
    </>
  );
}

function Tags({ item }: { item: (typeof menu)[number]["items"][number] }) {
  return (
    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-mist">
      {item.signature && <span className="text-champagne">Chef&apos;s pick</span>}
      {item.vegetarian && <span className="text-jade">Vegetarian</span>}
      {item.spicy && <span className="text-amber">Spicy</span>}
      {item.allergens.length > 0 && (
        <span>Contains {item.allergens.map((a) => allergenLabel[a].toLowerCase()).join(", ")}</span>
      )}
    </p>
  );
}
