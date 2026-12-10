"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Cards that swipe sideways on small screens (with snap points and position dots)
 * and fall back to a 3-column grid from the `until` breakpoint up.
 * Keeps long stacks of cards from turning the page into a scroll marathon on phones.
 */
const layouts = {
  md: {
    track: "md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0",
    item: "w-[84%] sm:w-[58%] md:w-auto",
    dots: "md:hidden",
  },
  lg: {
    track: "lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0",
    item: "w-[84%] sm:w-[58%] md:w-[46%] lg:w-auto",
    dots: "lg:hidden",
  },
} as const;

export function SwipeRow({
  label,
  items,
  until,
  className = "",
}: {
  label: string;
  items: { key: string; node: ReactNode }[];
  until: keyof typeof layouts;
  className?: string;
}) {
  const layout = layouts[until];
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const cards = [...root.children] as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(cards.indexOf(entry.target as HTMLElement));
        }
      },
      { root, threshold: 0.6 },
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [items.length]);

  function show(index: number) {
    const root = track.current;
    const card = root?.children[index] as HTMLElement | undefined;
    if (!root || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.scrollTo({ left: card.offsetLeft - root.offsetLeft - parseFloat(getComputedStyle(root).paddingLeft), behavior: reduce ? "auto" : "smooth" });
  }

  // Tabbing into a card the row hasn't scrolled to: the browser's own nudge only shows part of it
  // and snapping can pull it straight back out of view, so bring the whole card in.
  function revealFocused(target: EventTarget) {
    const root = track.current;
    if (!root || !(target instanceof Node)) return;
    const index = [...root.children].findIndex((card) => card.contains(target));
    const card = root.children[index] as HTMLElement | undefined;
    if (!card) return;
    const box = card.getBoundingClientRect();
    const view = root.getBoundingClientRect();
    if (box.left < view.left - 1 || box.right > view.right + 1) show(index);
  }

  return (
    <div className={className}>
      <div
        ref={track}
        onFocus={(event) => revealFocused(event.target)}
        data-swipe-until={until}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        className={`no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 pb-1 ${layout.track}`}
      >
        {items.map((item, index) => (
          <div
            key={item.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${items.length}`}
            className={`flex shrink-0 snap-start ${layout.item}`}
          >
            {item.node}
          </div>
        ))}
      </div>

      <div className={`mt-5 flex items-center justify-center gap-1 ${layout.dots}`}>
        {items.map((item, index) => (
          <button
            key={item.key}
            type="button"
            aria-label={`Show card ${index + 1} of ${items.length}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => show(index)}
            className="group grid h-6 w-7 place-items-center"
          >
            <span
              aria-hidden="true"
              className={`block h-1 rounded-full transition-all duration-300 ease-out ${
                index === active ? "w-6 bg-champagne" : "w-1.5 bg-pearl/30 group-hover:bg-pearl/60"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
