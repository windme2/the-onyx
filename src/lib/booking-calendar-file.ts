"use client";

import { experiences, restaurant, zones, type ExperienceId, type ZoneId } from "./data";

type CalendarBooking = { code: string; date: string; time: string; experience: ExperienceId; zone: ZoneId };

const stamp = (time: number) => new Date(time).toISOString().replace(/[-:]|\.\d{3}/g, "");
const text = (value: string) => value.replaceAll("\\", "\\\\").replace(/\r?\n/g, "\\n").replace(/[,;]/g, "\\$&");

export function downloadBookingCalendar({ code, date, time, experience, zone }: CalendarBooking) {
  const exp = experiences.find((item) => item.id === experience)!;
  const seating = zones.find((item) => item.id === zone)!;
  const start = Date.parse(`${date}T${time}:00+07:00`);
  const end = start + exp.durationMinutes * 60_000;
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${restaurant.name}//Booking//EN`,
    "BEGIN:VEVENT",
    `UID:${code}@${restaurant.email.split("@")[1]}`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(`${restaurant.name} ${restaurant.floor}, ${exp.short}`)}`,
    `LOCATION:${text(restaurant.address.join(", "))}`,
    `DESCRIPTION:${text(`Booking ${code}. ${seating.name}. ${restaurant.dressCode}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `onyx-${code}.ics` });
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
