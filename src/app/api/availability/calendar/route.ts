import type { NextRequest } from "next/server";
import { getCalendar } from "@/lib/availability";
import { experiences, MAX_GUESTS, zones } from "@/lib/data";

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const experience = experiences.find((item) => item.id === params.get("experience"));
  const party = Number(params.get("party"));
  const zoneParam = params.get("zone");
  const zone = zoneParam === null ? undefined : zones.find((item) => item.id === zoneParam);
  if (!experience || !Number.isInteger(party) || party < 1 || party > MAX_GUESTS) {
    return Response.json({ error: `Choose an experience and a group of 1–${MAX_GUESTS} guests.` }, { status: 400 });
  }
  if (zoneParam !== null && !zone?.serves.includes(experience.id)) {
    return Response.json({ error: "Choose a seating area for this experience." }, { status: 400 });
  }

  return Response.json({ days: getCalendar(experience, party, zone?.id) }, { headers: { "Cache-Control": "no-store" } });
}
