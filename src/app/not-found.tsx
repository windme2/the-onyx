import type { Metadata } from "next";
import Link from "next/link";
import { restaurant } from "@/lib/data";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70svh] max-w-7xl flex-col justify-center px-5 py-20 sm:py-28 lg:px-8">
      <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">404</p>
      <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.05] text-balance sm:text-6xl">
        This table isn&rsquo;t on our floor plan
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-pearl/85">
        The page may have moved, or the link was mistyped. Everything at {restaurant.name} is a short walk from here.
      </p>
      <div className="mt-8 grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-champagne px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
        >
          Back to home
        </Link>
        <Link
          href="/reserve"
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/25 px-6 py-3 text-sm text-pearl transition-colors hover:border-pearl"
        >
          Book a table
        </Link>
      </div>
    </section>
  );
}
