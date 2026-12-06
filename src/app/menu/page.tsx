import type { Metadata } from "next";
import Link from "next/link";
import { MenuBrowser } from "@/components/menu-browser";
import { restaurant } from "@/lib/data";

export const metadata: Metadata = {
  title: "Menus",
  description:
    `The dinner buffet stations, the eight-course tasting menu and the Sky Bar list at ${restaurant.name}, with prices and allergens.`,
};

export default function MenuPage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-5 pt-14 pb-10 sm:pt-20 lg:px-8">
        <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">
          Seasonal dishes &amp; drinks · Net pricing
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl">Menus</h1>
          <Link
            href="/experiences"
            className="inline-flex min-h-11 items-center text-sm text-champagne underline-offset-4 hover:underline"
          >
            Compare dining concepts
          </Link>
        </div>
        <p className="mt-4 max-w-xl leading-relaxed text-mist">
          All prices are net and include VAT and service. Use Dietary to hide dishes with ingredients you avoid;
          the kitchen can adapt most dishes if you tell us when you book.
        </p>
      </header>
      <MenuBrowser />
    </>
  );
}
