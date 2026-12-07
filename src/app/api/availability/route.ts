import type { NextRequest } from "next/server";
import { getSlots, isClosed } from "@/lib/availability";
import { experiences, MAX_GUESTS, zones, type ExperienceId, type ZoneId } from "@/lib/data";
import { bangkokToday, BOOKING_DAYS, isDateInBookingWindow } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const date = params.get("date") ?? "";
  const zone = (params.get("zone") ?? "indoor") as ZoneId;
  const experience = (params.get("experience") ?? "buffet") as ExperienceId;
  const party = Number(params.get("party") ?? 2);

  if (!isDateInBookingWindow(date, bangkokToday(Date.now()))) {
    return Response.json({ error: `Choose a date in the ${BOOKING_DAYS}-day booking window.` }, { status: 400 });
  }

  if (
    !zones.some((z) => z.id === zone) ||
    !experiences.some((e) => e.id === experience) ||
    !Number.isInteger(party) || party < 1 || party > MAX_GUESTS
  ) {
    return Response.json(
      { error: `Choose a seating area, an experience and a group of 1–${MAX_GUESTS} guests.` },
      { status: 400 },
    );
  }

  return Response.json(
    {
      date,
      zone,
      experience,
      party,
      closed: isClosed(date, experience),
      slots: getSlots(date, zone, experience, party),
      alternatives: zones
        .filter((option) => option.id !== zone && option.serves.includes(experience))
        .flatMap((option) => getSlots(date, option.id, experience, party)
          .filter((slot) => slot.tablesLeft > 0)
          .map((slot) => ({ zone: option.id, time: slot.time }))),
      updatedAt: Date.now(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
