import { createBooking } from "@/lib/availability";
import { sendConfirmation } from "@/lib/booking-email";
import { experiences, MAX_GUESTS, zones, type ExperienceId, type ZoneId } from "@/lib/data";
import { bangkokToday, BOOKING_DAYS, isDateInBookingWindow } from "@/lib/dates";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const errors: Record<string, string> = {};

  const name = String(body?.name ?? "").trim().slice(0, 120);
  const phone = String(body?.phone ?? "").trim().slice(0, 40);
  const email = String(body?.email ?? "").trim();
  const adults = Number(body?.adults);
  const children = Number(body?.children ?? 0);
  const zone = body?.zone as ZoneId;
  const experience = body?.experience as ExperienceId;

  if (name.length < 2) errors.name = "Enter the name the booking should be under.";
  if (phone.replace(/\D/g, "").length < 9) errors.phone = "Enter a mobile number we can reach on the day.";
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))
    errors.email = "Check the email address, or leave it blank.";
  const requestToken = body?.requestToken ?? null;
  if (requestToken !== null && (typeof requestToken !== "string" || !/^[a-f0-9]{64}$/.test(requestToken)))
    errors.form = "This booking request is invalid. Reload the form and try again.";
  if (!experiences.some((e) => e.id === experience)) errors.experience = "Choose the buffet, tasting menu or Sky Bar.";
  if (!zones.some((z) => z.id === zone)) errors.zone = "Choose where you'd like to sit.";
  if (!isDateInBookingWindow(body?.date, bangkokToday(Date.now())))
    errors.time = `Choose a date in the ${BOOKING_DAYS}-day booking window.`;
  else if (typeof body?.time !== "string" || !/^\d{2}:\d{2}$/.test(body.time))
    errors.time = "Choose a date and time.";
  if (!Number.isInteger(adults) || !Number.isInteger(children) || adults < 1 || children < 0 || adults + children > MAX_GUESTS)
    errors.party = `Bookings online are for 1–${MAX_GUESTS} guests.`;
  if (experience === "bar" && children > 0) errors.party = "The Sky Deck is for guests 18 and over.";

  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  const result = createBooking({
    experience,
    date: body.date,
    time: body.time,
    zone,
    adults,
    children,
    name,
    phone,
    email,
    allergies: Array.isArray(body.allergies) ? body.allergies.slice(0, 10).map((item: unknown) => String(item).slice(0, 40)) : [],
    allergyNote: String(body.allergyNote ?? "").slice(0, 300),
    occasion: body.occasion ? String(body.occasion).slice(0, 40) : null,
    note: String(body.note ?? "").slice(0, 500),
  }, requestToken);

  if (!result) {
    return Response.json(
      { errors: { time: "Another guest just booked the last table at that time. Pick another time." } },
      { status: 409 },
    );
  }

  const emailStatus = await sendConfirmation(result.email, result.booking);
  return Response.json({ ...result.booking, emailStatus }, {
    status: result.replayed ? 200 : 201,
    headers: { "Cache-Control": "no-store" },
  });
}
