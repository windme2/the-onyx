import type { Metadata } from "next";
import Link from "next/link";
import { FloorAtmosphere } from "@/components/floor-atmosphere";
import { restaurant } from "@/lib/data";

export const metadata: Metadata = {
  title: "Rooms & Rooftop",
  description: `Tour the dining rooms and rooftop across ${restaurant.floors} at ${restaurant.name}: the climate-controlled Glass Dining Room, Riverside Terrace, open-air Sky Deck and private suites.`,
};

export default function SpacesPage() {
  return (
    <>
      <FloorAtmosphere asHero />

      <section className="bg-night-2 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-pearl/15 bg-night p-6">
              <h3 className="font-display text-2xl">Our monsoon-season promise</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-pearl/80">
                Every Riverside Terrace booking has a matching backup table held unbooked inside the Glass Dining Room.
                If rain rolls across the river mid-evening, our team moves your table seamlessly indoors.
              </p>
            </div>
            <div className="rounded-2xl border border-pearl/15 bg-night p-6">
              <h3 className="font-display text-2xl">Hosting more than 14 guests?</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-pearl/80">
                For celebrations of 15 to 120 guests, we open the private Level 60 River Salon or arrange a full-floor
                takeover of Level 61 and the Sky Deck.
              </p>
              <Link
                href="/events"
                className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-champagne underline-offset-4 hover:underline"
              >
                Explore private dining &amp; buyouts
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
