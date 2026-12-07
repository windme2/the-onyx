import { randomUUID } from "node:crypto";
import { restaurant } from "./data";
import { longDate } from "./dates";

type BookingLink = { code: string; date: string; time: string; managePath: string };

function emailConfig() {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ONYX_EMAIL_FROM;
  const origin = process.env.ONYX_PUBLIC_URL;
  if (!key || !from || !origin) return null;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" ? { key, from, origin: url.origin } : null;
  } catch {
    return null;
  }
}

export function bookingEmailAvailable() {
  return emailConfig() !== null;
}

async function sendEmail(to: string, subject: string, idempotencyKey: string, message: (origin: string) => string) {
  const config = emailConfig();
  if (!config) return "unavailable";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({ from: config.from, to: [to], subject, text: message(config.origin) }),
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? "sent" : "unavailable";
  } catch {
    return "unavailable";
  }
}

export async function sendConfirmation(email: string, booking: BookingLink) {
  if (!email) return "skipped";
  return sendEmail(email, `${restaurant.name} reservation ${booking.code}`, `onyx-confirmation-${booking.code}`, (origin) => [
    `Your reservation at ${restaurant.name} is confirmed for ${longDate(booking.date)} at ${booking.time} (Bangkok time).`,
    `Booking reference: ${booking.code}`,
    `View, change or cancel your booking: ${new URL(booking.managePath, origin).href}`,
    "Keep this link private. Anyone with the link can manage the booking.",
  ].join("\n\n"));
}

export function sendRecoveryEmail(email: string, links: BookingLink[], expiresInMinutes: number) {
  return sendEmail(email, `Your booking links for ${restaurant.name}`, `onyx-recovery-${randomUUID()}`, (origin) => [
    "Use these private links to manage your upcoming reservations.",
    ...links.map(({ code, date, time, managePath }) =>
      `${code} · ${longDate(date)} at ${time} (Bangkok time)\n${new URL(managePath, origin).href}`),
    `These links expire in ${expiresInMinutes} minutes. If you didn't ask for them, you can ignore this email.`,
  ].join("\n\n"));
}
