import type { NextRequest } from "next/server";
import { changeBooking, getBooking, getSlots } from "@/lib/availability";
import { bangkokToday, BOOKING_DAYS, isDateInBookingWindow } from "@/lib/dates";

const tokenFrom = (request: Request) => request.headers.get("Authorization")?.match(/^Bearer ([\w-]{43})$/)?.[1] ?? "";
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const dateError = `Choose a date in the ${BOOKING_DAYS}-day booking window.`;

export function GET(request: NextRequest) {
  const booking = getBooking(tokenFrom(request));
  if (!booking) return reply({ error: "This booking link is invalid or has expired." }, 404);

  const requestedDate = request.nextUrl.searchParams.get("date");
  if (requestedDate !== null && !isDateInBookingWindow(requestedDate, bangkokToday(Date.now()))) {
    return reply({ error: dateError }, 422);
  }
  const date = requestedDate ?? booking.date;
  const slots = booking.canManage
    ? getSlots(date, booking.zone, booking.experience, booking.adults + booking.children, booking.code)
        .filter((slot) => slot.tablesLeft > 0)
        .map((slot) => slot.time)
    : [];
  return reply({ booking, slots });
}

type ChangeResult = ReturnType<typeof changeBooking>;

function changed(result: ChangeResult) {
  if (result.status === "missing") return reply({ error: "This booking link is invalid." }, 404);
  if (result.status === "closed") return reply({ error: "This booking can no longer be changed online." }, 409);
  if (result.status === "unavailable") return reply({ error: "That time is no longer available. Choose another time." }, 409);
  return reply({ booking: result.booking });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isDateInBookingWindow(body?.date, bangkokToday(Date.now()))) return reply({ error: dateError }, 422);
  if (typeof body?.time !== "string" || !/^\d{2}:\d{2}$/.test(body.time)) {
    return reply({ error: "Choose a date and time." }, 422);
  }
  return changed(changeBooking(tokenFrom(request), { date: body.date, time: body.time }));
}

export function DELETE(request: Request) {
  return changed(changeBooking(tokenFrom(request), null));
}
