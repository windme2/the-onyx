import Link from "next/link";
import { restaurant, siteNav } from "@/lib/data";
import { Logo } from "./site-header";

export function SiteFooter() {
  return (
    <footer id="site-footer" className="border-t border-pearl/10 bg-night">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-12 sm:gap-12 sm:py-16 lg:grid-cols-[1.35fr_0.9fr_1fr_1fr] lg:px-8 lg:py-20">
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" aria-label={`${restaurant.name}, home`} className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist">
            {restaurant.lift} Saphan Taksin BTS, exit 3, is a six-minute walk away, or take the Chao Phraya Express boat
            to Sathorn Pier.
          </p>
          <Link
            href="/visit"
            className="mt-1 inline-flex min-h-11 items-center text-sm text-champagne underline-offset-4 hover:underline"
          >
            Directions, dress code &amp; guest guide
          </Link>
        </div>

        <div>
          <h2 className="font-display text-xl">Explore</h2>
          <ul className="mt-2 text-sm text-pearl/80 lg:mt-4 lg:space-y-2.5">
            {siteNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-10 items-center transition-colors hover:text-pearl lg:min-h-0">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/reserve" className="inline-flex min-h-10 items-center text-champagne transition-colors hover:text-champagne-2 lg:min-h-0">
                Book a table
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-xl">Hours</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {restaurant.hours.map((h) => (
              <div key={h.label}>
                <dt className="text-mist">{h.label}</dt>
                <dd className="text-pearl/85">{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h2 className="font-display text-xl">Find us</h2>
          <address className="mt-4 text-sm leading-relaxed text-pearl/80 not-italic">
            {restaurant.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <a
            className="mt-0.5 inline-flex min-h-11 items-center text-sm text-champagne underline-offset-4 hover:underline"
            href={restaurant.mapHref}
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps
          </a>
        </div>
      </div>

      <div className="border-t border-pearl/10">
        <div className="mx-auto flex max-w-7xl flex-col px-5 pt-6 pb-3 text-xs text-mist/80 sm:flex-row sm:items-center sm:justify-between sm:py-3 lg:px-8">
          <p>© 2026 {restaurant.name} by windyoncloud</p>
          <Link href="/reserve/manage" className="inline-flex min-h-11 items-center text-champagne underline-offset-4 hover:underline">
            Manage a booking or recover your link
          </Link>
        </div>
      </div>
    </footer>
  );
}
