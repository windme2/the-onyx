"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Shared scroll observer fallback for browsers without CSS `animation-timeline: view()`.
 * When native CSS scroll-driven animations are supported, zero JS scroll listeners attach.
 */
function useParallaxFallback(
  ref: React.RefObject<HTMLElement | null>,
  maxOffsetPx: number,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    // Skip if CSS scroll-driven animations handle it natively on the compositor
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()")) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(width >= 48rem)");
    if (reducedMotion.matches || !desktop.matches) return;

    let rafId = 0;
    let active = false;

    const update = () => {
      rafId = 0;
      if (!active || !el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Normalized progress from -1 (entering bottom) to +1 (leaving top)
      const centerDelta = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, centerDelta));
      const offset = (-clamped * maxOffsetPx).toFixed(2);
      el.style.setProperty("--parallax-y", `${offset}px`);
    };

    const onScroll = () => {
      if (!rafId && active) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        active = Boolean(entry?.isIntersecting);
        if (active) {
          update();
          window.addEventListener("scroll", onScroll, { passive: true });
          window.addEventListener("resize", onScroll, { passive: true });
        } else {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
        }
      },
      { rootMargin: "120px 0px" },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ref, maxOffsetPx]);
}

export function ParallaxMedia({
  children,
  className = "",
  strength = 36,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  useParallaxFallback(trackRef, strength);

  return (
    <div className={`overflow-hidden ${className}`}>
      <div
        ref={trackRef}
        data-parallax="css"
        className="parallax-media-track relative h-full w-full"
      >
        {children}
      </div>
    </div>
  );
}

export function ParallaxOffset({
  children,
  className = "",
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  direction?: "up" | "down";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useParallaxFallback(ref, direction === "up" ? -20 : 16);

  return (
    <div
      ref={ref}
      data-parallax-dir={direction}
      className={`parallax-offset-track ${className}`}
    >
      {children}
    </div>
  );
}
