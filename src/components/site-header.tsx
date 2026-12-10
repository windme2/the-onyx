"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { markPaths } from "@/lib/brand";
import { restaurant, siteNav } from "@/lib/data";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 28 28"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-6 shrink-0 text-champagne"
      >
        <path
          d={markPaths.outer}
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <path
          d={markPaths.inner}
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <path
          d={markPaths.spokes}
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
      </svg>
      <span className="font-display text-[1.6rem] leading-none tracking-[0.02em]">
        {restaurant.name}
      </span>
    </span>
  );
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const progressBar = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const onReserve = pathname.startsWith("/reserve");
  const onManage = pathname.startsWith("/reserve/manage");
  const onHome = pathname === "/";
  const onMenu = pathname.startsWith("/menu");

  // Home only: the header sits clear over the hero until the page moves, and a hairline on its
  // bottom edge tracks how far down the page you are.
  useEffect(() => {
    if (!onHome) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 8);
      if (progressBar.current) {
        progressBar.current.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onHome]);

  const clear = onHome && !scrolled && !open;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    const desktop = window.matchMedia("(width >= 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  return (
    <>
      <header
        className={`sticky top-0 transition-[background-color,backdrop-filter] duration-500 ease-out ${
          clear ? "bg-transparent" : "bg-night/90 backdrop-blur-lg"
        } ${open ? "z-50" : "z-40"}`}
      >
        <div
          className={`relative flex h-[var(--site-header-height)] border-b transition-colors duration-500 ease-out ${
            clear ? "border-transparent" : "border-pearl/10"
          }`}
        >
          {onHome && (
            <span
              ref={progressBar}
              aria-hidden="true"
              style={{ transform: "scaleX(0)" }}
              className={`pointer-events-none absolute inset-x-0 -bottom-px h-0.5 origin-left bg-linear-to-r from-champagne/40 via-champagne to-champagne-2 transition-opacity duration-500 ${
                clear ? "opacity-0" : "opacity-100"
              }`}
            />
          )}
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
            <Link
              href="/"
              aria-label={`${restaurant.name}, home`}
              aria-current={onHome ? "page" : undefined}
              onClick={(event) => {
                setOpen(false);
                // Already home: glide back to the top instead of a no-op navigation
                if (onHome) {
                  event.preventDefault();
                  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
                }
              }}
              className="shrink-0"
            >
              <Logo />
            </Link>

            <nav className="hidden items-center gap-1 lg:flex xl:gap-2" aria-label="Main">
              {siteNav.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex min-h-11 items-center px-3.5 text-sm transition-colors after:pointer-events-none after:absolute after:inset-x-3.5 after:bottom-2 after:origin-left after:rounded-full after:transition-transform after:duration-200 after:ease-out ${
                      active
                        ? "font-medium text-pearl after:h-0.5 after:scale-x-100 after:bg-champagne"
                        : "text-pearl/70 hover:text-pearl after:h-px after:scale-x-0 after:bg-champagne/75 hover:after:scale-x-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <Link
                href="/reserve/manage"
                aria-current={onManage ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`hidden min-h-11 items-center justify-center rounded-full border px-4 py-2 text-xs font-medium transition-colors md:inline-flex xl:text-sm ${
                  onManage
                    ? "border-champagne bg-champagne/15 text-champagne"
                    : "border-pearl/25 bg-pearl/5 text-pearl/90 hover:border-champagne/60 hover:bg-champagne/10 hover:text-pearl"
                }`}
              >
                Manage booking
              </Link>
              <Link
                href="/reserve"
                aria-current={pathname === "/reserve" ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`min-h-9 items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:inline-flex sm:min-h-11 sm:px-5 sm:py-2 sm:text-sm ${
                  pathname === "/reserve"
                    ? "border border-champagne/60 bg-champagne/15 text-champagne"
                    : "bg-champagne text-night hover:bg-champagne-2"
                } ${onHome || open ? "inline-flex" : "hidden"}`}
              >
                Book a table
              </Link>
              <button
                ref={menuButton}
                type="button"
                className="-mr-2 grid size-11 place-items-center lg:hidden"
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((v) => !v)}
              >
                <span className="relative block h-3 w-6" aria-hidden>
                  <span
                    className={`absolute left-0 h-px w-6 bg-pearl transition-transform ${open ? "top-1.5 rotate-45" : "top-0"}`}
                  />
                  <span
                    className={`absolute left-0 h-px w-6 bg-pearl transition-transform ${open ? "top-1.5 -rotate-45" : "top-3"}`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        {open && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="absolute inset-x-0 top-full h-[calc(100dvh-var(--site-header-height))] overflow-y-auto overscroll-contain bg-night px-5 pt-3 pb-10 lg:hidden"
          >
            {siteNav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`block border-b border-pearl/10 py-4 font-display text-3xl ${active ? "text-champagne" : "text-pearl"}`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* "Book a table" lives in the header bar, so the menu only adds Manage */}
            <Link
              href="/reserve/manage"
              aria-current={onManage ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="mt-6 flex min-h-11 items-center justify-center rounded-full border border-pearl/25 px-5 py-2.5 text-sm text-pearl transition-colors hover:border-pearl"
            >
              Manage a booking
            </Link>
          </nav>
        )}
      </header>

      {/* Thumb-reach actions on phones for subpages */}
      {!onHome && !onReserve && !open && (
        <div data-bottom-bar="site" className="fixed inset-x-0 bottom-0 z-40 border-t border-pearl/10 bg-night/95 px-4 pt-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] backdrop-blur-lg sm:hidden">
          <div className="flex gap-2.5">
            <Link
              href={onMenu ? "/experiences" : "/menu"}
              className="flex-1 rounded-full border border-pearl/25 py-2.5 text-center text-xs font-medium"
            >
              {onMenu ? "Dining" : "View menu"}
            </Link>
            <Link
              href="/reserve"
              className="flex-[1.25] rounded-full bg-champagne py-2.5 text-center text-xs font-medium text-night"
            >
              Book a table
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
