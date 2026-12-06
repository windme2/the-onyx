"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { restaurant, siteNav } from "@/lib/data";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="size-6 shrink-0 text-champagne"
      >
        <path
          d="M14 2.25 24 8.25v11.5L14 25.75 4 19.75V8.25L14 2.25Z"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <path
          d="M14 6.5 20 10.2v7.6L14 21.5l-6-3.7v-7.6L14 6.5Z"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <path
          d="M14 2.25v4.25m0 15v4.25M4 8.25l4 1.95m12 7.6 4 1.95M24 8.25l-4 1.95m-12 7.6-4 1.95"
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
  const onReserve = pathname.startsWith("/reserve");
  const onManage = pathname.startsWith("/reserve/manage");
  const onHome = pathname === "/";
  const onMenu = pathname.startsWith("/menu");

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
      <header className={`sticky top-0 bg-night/90 backdrop-blur-lg ${open ? "z-50" : "z-40"}`}>
        <div className="flex h-[var(--site-header-height)] border-b border-pearl/10">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
            <Link
              href="/"
              aria-label={`${restaurant.name}, home`}
              aria-current={onHome ? "page" : undefined}
              onClick={() => setOpen(false)}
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
                } ${onHome ? "inline-flex" : "hidden"}`}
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
            <Link
              href="/"
              aria-current={onHome ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`flex items-baseline justify-between border-b border-pearl/10 py-4 ${
                onHome ? "text-champagne" : "text-pearl"
              }`}
            >
              <span className="font-display text-2xl">Overview</span>
              <span className="text-xs text-mist">Home</span>
            </Link>

            {siteNav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="block border-b border-pearl/10 py-4"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className={`font-display text-3xl ${active ? "text-champagne" : "text-pearl"}`}>
                      {item.label}
                    </span>
                    {active && (
                      <span className="rounded-full border border-champagne/40 bg-champagne/10 px-2.5 py-0.5 text-xs text-champagne">
                        Current
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-xs text-mist">{item.description}</span>
                </Link>
              );
            })}

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              <Link
                href="/reserve"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full bg-champagne px-5 py-2.5 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
              >
                Book a table
              </Link>
              <Link
                href="/reserve/manage"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full border border-pearl/25 px-5 py-2.5 text-sm text-pearl transition-colors hover:border-pearl"
              >
                Manage a booking
              </Link>
            </div>

            <div className="mt-8 border-t border-pearl/10 pt-5 text-sm text-mist">
              <p>{restaurant.floors} · Open daily from 17:00</p>
              <a href={restaurant.phoneHref} className="mt-2 inline-block text-pearl/85 hover:text-pearl">
                Call {restaurant.phone}
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* Thumb-reach actions on phones for subpages */}
      {!onHome && !onReserve && !open && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-pearl/10 bg-night/95 px-4 pt-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] backdrop-blur-lg sm:hidden">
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
