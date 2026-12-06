// Pure date helpers. Call them from effects or handlers only: with Cache Components on,
// reading the current time during a client render would block prerendering.

export function bangkokToday(now: number) {
  return new Date(now + 7 * 3600_000).toISOString().slice(0, 10);
}

export const BOOKING_DAYS = 30;

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function lastBookingDate(today: string) {
  return addDays(today, BOOKING_DAYS - 1);
}

export function isDateInBookingWindow(date: unknown, today: string): date is string {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
    && date >= today && date <= lastBookingDate(today);
}

export function upcomingDates(now: number, count = 21) {
  const today = bangkokToday(now);
  return Array.from({ length: count }, (_, i) => addDays(today, i));
}

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(new Date(`${iso}T00:00:00Z`));

export const weekday = (iso: string) => fmt(iso, { weekday: "short" });
export const dayNum = (iso: string) => fmt(iso, { day: "numeric" });
export const monthShort = (iso: string) => fmt(iso, { month: "short" });
export const monthYear = (iso: string) => fmt(iso, { month: "long", year: "numeric" });
export const longDate = (iso: string) => fmt(iso, { weekday: "long", day: "numeric", month: "long" });
export const isMonday = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay() === 1;

export function relativeLabel(iso: string, today: string) {
  if (iso === today) return "Today";
  if (iso === addDays(today, 1)) return "Tomorrow";
  return weekday(iso);
}

export function datesFrom(today: string, count = 21) {
  return Array.from({ length: count }, (_, i) => addDays(today, i));
}
