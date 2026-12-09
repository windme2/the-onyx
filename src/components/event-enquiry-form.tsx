"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { eventVenues } from "@/lib/data";
import { longDate } from "@/lib/dates";
import { useToday } from "@/lib/use-client-values";

const occasions = [
  "Birthday or milestone dinner",
  "Corporate or executive hosting",
  "Proposal or engagement",
  "Wedding reception",
  "Press or product launch",
  "Other private gathering",
];

/** Fields with server-side errors, in the order they appear in the form, and their input ids. */
const fieldIds: Record<string, string> = {
  venue: "enquiry-venue",
  preferredDate: "enquiry-date",
  guests: "enquiry-guests",
  name: "enquiry-name",
  phone: "enquiry-phone",
  email: "enquiry-email",
};

type SubmittedEnquiry = {
  reference: string;
  name: string;
  venue: string;
  occasion: string;
  preferredDate: string;
  guests: number;
};

const inputStyle =
  "mt-1.5 min-h-12 w-full scroll-mt-28 rounded-lg border border-pearl/20 bg-night px-3.5 py-2.5 text-base text-pearl placeholder:text-mist/55 transition-colors hover:border-pearl/40 focus:border-champagne focus:outline-none";

export function EventEnquiryForm() {
  const today = useToday();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [venue, setVenue] = useState("orchid");
  const [occasion, setOccasion] = useState(occasions[0]);
  const [preferredDate, setPreferredDate] = useState("");
  const [guests, setGuests] = useState("12");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedEnquiry | null>(null);

  const selectedVenue = eventVenues.find((v) => v.id === venue);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrors({});

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          venue,
          occasion,
          preferredDate,
          guests: Number(guests),
          notes,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const found: Record<string, string> = data?.errors ?? { form: "We couldn’t send your enquiry right now. Please try again." };
        setErrors(found);
        const first = Object.keys(fieldIds).find((field) => found[field]);
        if (first) requestAnimationFrame(() => document.getElementById(fieldIds[first])?.focus());
        return;
      }
      setSubmitted(data as SubmittedEnquiry);
    } catch {
      setErrors({ form: "Connection lost while sending your enquiry. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    const venueLabel =
      eventVenues.find((v) => v.id === submitted.venue)?.name ?? "Open to suggestions";

    return (
      <div
        role="status"
        aria-live="polite"
        className="booking-success-copy rounded-2xl border border-champagne/35 bg-night-2 p-6 sm:p-8"
      >
        <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">
          Demo enquiry · {submitted.reference}
        </p>
        <h3 className="mt-2 font-display text-3xl leading-tight">Your enquiry is complete</h3>
        <p className="mt-3 text-sm leading-relaxed text-pearl/80">
          Thanks, {submitted.name}. This demo shows your enquiry summary and reference number.
        </p>

        <dl className="mt-6 grid gap-4 rounded-xl border border-pearl/10 bg-night p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-mist">Space</dt>
            <dd className="mt-0.5 text-pearl">{venueLabel}</dd>
          </div>
          <div>
            <dt className="text-xs text-mist">Preferred date &amp; party</dt>
            <dd className="mt-0.5 text-pearl">
              {longDate(submitted.preferredDate)} · {submitted.guests} guests
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-mist">Occasion</dt>
            <dd className="mt-0.5 text-pearl">{submitted.occasion}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {submitted.guests <= 14 && (
            <Link
              href={`/reserve?zone=vip&adults=${Math.min(14, Math.max(6, submitted.guests))}&date=${submitted.preferredDate}`}
              className="inline-flex min-h-11 items-center rounded-full bg-champagne px-6 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
            >
              Or book The Orchid instantly
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setNotes("");
            }}
            className="inline-flex min-h-11 items-center text-sm text-pearl/75 underline-offset-4 hover:text-pearl hover:underline"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      noValidate
      className="rounded-2xl border border-pearl/15 bg-night-2 p-6 shadow-2xl sm:p-8"
    >
      <h3 className="font-display text-2xl sm:text-3xl">Request a private event proposal</h3>
      <p className="mt-2 text-sm text-mist">
        Use sample contact details to preview the enquiry form and confirmation.
      </p>

      {errors.form && (
        <p role="alert" className="mt-4 rounded-lg border border-rose/40 bg-rose/10 px-4 py-3 text-sm text-rose">
          {errors.form}
        </p>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="enquiry-venue" className="block text-sm font-medium text-pearl/90">
            Preferred space
          </label>
          {/* The native select stays on top (transparent) for touch, keyboard and screen readers;
              the box underneath shows the choice and can wrap, which a select cannot. */}
          <div className="select relative mt-1.5 min-h-12 w-full rounded-lg border border-pearl/20 bg-night py-2.5 pr-11 pl-3.5 text-pearl transition-colors hover:border-pearl/40 has-[select:focus]:border-champagne">
            <div aria-hidden="true">
              <span className="block text-base leading-snug">{selectedVenue?.name ?? "Not sure yet"}</span>
              <span className="mt-0.5 block text-sm leading-snug text-mist">
                {selectedVenue ? selectedVenue.seated : "We’ll advise based on your group"}
              </span>
            </div>
            <select
              id="enquiry-venue"
              aria-invalid={Boolean(errors.venue)}
              aria-describedby={errors.venue ? "enquiry-venue-error" : undefined}
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="absolute inset-0 size-full scroll-mt-28 cursor-pointer appearance-none rounded-lg text-base opacity-0 [color-scheme:dark]"
            >
              {eventVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.seated})
                </option>
              ))}
              <option value="unsure">Not sure yet — advise based on our group</option>
            </select>
          </div>
          {errors.venue && <p id="enquiry-venue-error" className="mt-1 text-xs text-rose">{errors.venue}</p>}
        </div>

        <div>
          <label htmlFor="enquiry-date" className="block text-sm font-medium text-pearl/90">
            Preferred date
          </label>
          <input
            id="enquiry-date"
            aria-invalid={Boolean(errors.preferredDate)}
            aria-describedby={errors.preferredDate ? "enquiry-date-error" : undefined}
            type="date"
            min={today ?? undefined}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            required
            className={inputStyle}
          />
          {errors.preferredDate && <p id="enquiry-date-error" className="mt-1 text-xs text-rose">{errors.preferredDate}</p>}
        </div>

        <div>
          <label htmlFor="enquiry-guests" className="block text-sm font-medium text-pearl/90">
            Estimated guests (6–180)
          </label>
          <input
            id="enquiry-guests"
            aria-invalid={Boolean(errors.guests)}
            aria-describedby={errors.guests ? "enquiry-guests-error" : undefined}
            type="number"
            min={6}
            max={180}
            inputMode="numeric"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            required
            className={inputStyle}
          />
          {errors.guests && <p id="enquiry-guests-error" className="mt-1 text-xs text-rose">{errors.guests}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="enquiry-occasion" className="block text-sm font-medium text-pearl/90">
            Occasion
          </label>
          <select
            id="enquiry-occasion"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className={`select ${inputStyle} pr-11`}
          >
            {occasions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="enquiry-name" className="block text-sm font-medium text-pearl/90">
            Your name
          </label>
          <input
            id="enquiry-name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "enquiry-name-error" : undefined}
            type="text"
            autoComplete="name"
            placeholder="Nida Srisai"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={inputStyle}
          />
          {errors.name && <p id="enquiry-name-error" className="mt-1 text-xs text-rose">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="enquiry-phone" className="block text-sm font-medium text-pearl/90">
            Mobile / WhatsApp
          </label>
          <input
            id="enquiry-phone"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "enquiry-phone-error" : undefined}
            type="tel"
            autoComplete="tel"
            placeholder="+66 81 234 5678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className={inputStyle}
          />
          {errors.phone && <p id="enquiry-phone-error" className="mt-1 text-xs text-rose">{errors.phone}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="enquiry-email" className="block text-sm font-medium text-pearl/90">
            Email address
          </label>
          <input
            id="enquiry-email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "enquiry-email-error" : undefined}
            type="email"
            autoComplete="email"
            placeholder="nida@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputStyle}
          />
          {errors.email && <p id="enquiry-email-error" className="mt-1 text-xs text-rose">{errors.email}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="enquiry-notes" className="block text-sm font-medium text-pearl/90">
            Menus, timing or special requests <span className="font-normal text-mist">(optional)</span>
          </label>
          <textarea
            id="enquiry-notes"
            rows={3}
            placeholder="Seated tasting or cocktail reception, wine pairing budget, AV screen, dietary requirements…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={inputStyle}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-champagne px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2 disabled:opacity-60"
      >
        {submitting ? "Sending enquiry…" : "Send event enquiry"}
      </button>
    </form>
  );
}
