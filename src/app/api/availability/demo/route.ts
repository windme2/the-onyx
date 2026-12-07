import { connection } from "next/server";
import { getCalendar, getSlots } from "@/lib/availability";
import { experiences } from "@/lib/data";
import { addDays, bangkokToday } from "@/lib/dates";

const headers = { "Cache-Control": "no-store" };
const example = { experience: "buffet", zone: "indoor", adults: 2 } as const;

export async function GET() {
  await connection();

  const experience = experiences.find((item) => item.id === example.experience)!;
  const firstDay = addDays(bangkokToday(Date.now()), 3);
  const calendar = getCalendar(experience, example.adults, example.zone);
  for (const [date, status] of Object.entries(calendar)) {
    if (date < firstDay || (status !== "open" && status !== "few")) continue;
    const slot = getSlots(date, example.zone, example.experience, example.adults)
      .find((item) => item.tablesLeft > 0);
    if (slot) return Response.json({ ...example, date, time: slot.time }, { headers });
  }

  return Response.json({ error: "No demo table is available. Choose a table from the booking form." }, { status: 404, headers });
}
