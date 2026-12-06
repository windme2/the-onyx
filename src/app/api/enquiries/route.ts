import { randomBytes } from "node:crypto";
import { eventVenues } from "@/lib/data";
import { bangkokToday } from "@/lib/dates";

type StoredEnquiry = {
  reference: string;
  name: string;
  email: string;
  phone: string;
  venue: string;
  occasion: string;
  preferredDate: string;
  guests: number;
  notes: string;
  createdAt: string;
};

const enquiries: StoredEnquiry[] = [];
const validVenueIds = new Set([...eventVenues.map((v) => v.id), "unsure"]);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const errors: Record<string, string> = {};

  const name = String(body?.name ?? "").trim().slice(0, 120);
  const email = String(body?.email ?? "").trim().slice(0, 254);
  const phone = String(body?.phone ?? "").trim().slice(0, 40);
  const venue = String(body?.venue ?? "unsure").trim();
  const occasion = String(body?.occasion ?? "Celebration").trim().slice(0, 80);
  const preferredDate = String(body?.preferredDate ?? "").trim();
  const guests = Number(body?.guests);
  const notes = String(body?.notes ?? "").trim().slice(0, 1000);

  const today = bangkokToday(Date.now());

  if (name.length < 2) {
    errors.name = "Enter your name or the host’s name.";
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter an email address where we can send the proposal.";
  }
  if (phone.replace(/\D/g, "").length < 8) {
    errors.phone = "Enter a phone or WhatsApp/LINE number so our events team can reach you.";
  }
  if (!validVenueIds.has(venue)) {
    errors.venue = "Choose a preferred event space.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || preferredDate < today) {
    errors.preferredDate = "Choose an upcoming date for your event.";
  }
  if (!Number.isInteger(guests) || guests < 6 || guests > 180) {
    errors.guests = "Private dining enquiries cover 6 to 180 guests.";
  }

  if (Object.keys(errors).length > 0) {
    return Response.json({ errors }, { status: 422 });
  }

  const code = randomBytes(2).toString("hex").toUpperCase();
  const reference = `ONX-EV-${code}`;
  const record: StoredEnquiry = {
    reference,
    name,
    email,
    phone,
    venue,
    occasion,
    preferredDate,
    guests,
    notes,
    createdAt: new Date().toISOString(),
  };

  enquiries.unshift(record);
  if (enquiries.length > 200) enquiries.length = 200;

  return Response.json(record, {
    status: 201,
    headers: { "Cache-Control": "no-store" },
  });
}
