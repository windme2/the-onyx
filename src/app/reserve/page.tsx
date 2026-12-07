import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking-flow";
import { restaurant } from "@/lib/data";

export const metadata: Metadata = {
  title: "Book a table",
  description:
    `Live table times for the sunset buffet, tasting menu and Sky Bar at ${restaurant.name} ${restaurant.floor}. Choose your seat and book in under a minute.`,
};

export default function ReservePage() {
  return <BookingFlow />;
}
