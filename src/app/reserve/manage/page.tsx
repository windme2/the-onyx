import type { Metadata } from "next";
import { ManageBooking } from "@/components/manage-booking";

export const metadata: Metadata = {
  title: "Manage booking",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ManageBookingPage() {
  return <ManageBooking />;
}
