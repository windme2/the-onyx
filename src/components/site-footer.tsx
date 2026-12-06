import Link from "next/link";
import { restaurant, siteNav } from "@/lib/data";
import { Logo } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="border-t border-pearl/10 bg-night pb-28 sm:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_1fr_1fr] lg:px-8 lg:py-20">
        <div>
          <Link href="/" aria-label={`${restaurant.name}, home`}>
            <Logo />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist">
            {restaurant.lift} Saphan Taksin BTS, exit 3, is a six-minute walk away, or take the Chao Phraya Express boat
            to Sathorn Pier.
          </p>
          <Link
            href="/visit"
            className="mt-4 inline-block text-sm text-champagne underline-offset-4 hover:underline"
          >
            Directions, dress code &amp; guest guide
          </Link>
        </div>

        <div>
          <h2 className="font-display text-xl">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-pearl/80">
            <li>
              <Link href="/" className="transition-colors hover:text-pearl">
                Overview
              </Link>
            </li>
            {siteNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-pearl">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/reserve" className="text-champagne transition-colors hover:text-champagne-2">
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

        <div>
          <h2 className="font-display text-xl">Find &amp; contact</h2>
          <address className="mt-4 text-sm leading-relaxed text-pearl/80 not-italic">
            {restaurant.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <a
            className="mt-3 inline-block text-sm text-champagne underline-offset-4 hover:underline"
            href={restaurant.mapHref}
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps
          </a>
          <ul className="mt-4 space-y-1.5 text-sm text-pearl/85">
            <li>
              <a href={restaurant.phoneHref} className="hover:text-pearl">
                {restaurant.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${restaurant.email}`} className="break-all hover:text-pearl">
                {restaurant.email}
              </a>
            </li>
            <li className="text-mist">LINE {restaurant.line}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-pearl/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-mist/80 sm:flex-row sm:justify-between lg:px-8">
          <p>© 2026 {restaurant.name} {restaurant.floor}. All prices are net, including VAT and service charge.</p>
          <Link href="/reserve/manage" className="text-champagne underline-offset-4 hover:underline">
            Manage a booking or recover your link
          </Link>
        </div>
      </div>
    </footer>
  );
}
