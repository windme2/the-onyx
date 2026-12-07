import { after } from "next/server";
import { createRecoveryLinks } from "@/lib/availability";
import { bookingEmailAvailable, sendRecoveryEmail } from "@/lib/booking-email";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Enter the email address you used to book." }, { status: 400, headers });
  }
  if (!bookingEmailAvailable()) {
    return Response.json({ error: "Email recovery is unavailable right now." }, { status: 503, headers });
  }

  // Respond before looking up the address so the response does not disclose a matching booking.
  after(async () => {
    const recovery = createRecoveryLinks(email);
    if (recovery) await sendRecoveryEmail(recovery.email, recovery.links, recovery.expiresInMinutes);
  });
  return Response.json({ accepted: true }, { status: 202, headers });
}
