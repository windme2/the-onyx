"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { downloadBookingCalendar } from "@/lib/booking-calendar-file";
import { bookingChangeHours, bookingPrice, experiences, guestLabel, restaurant, thb, zones } from "@/lib/data";
import { BOOKING_DAYS, dayNum, isDateInBookingWindow, lastBookingDate, longDate, monthShort, weekday } from "@/lib/dates";
import { refreshSavedBooking, removeSavedBooking, useSavedBookings } from "@/lib/saved-bookings";
import { useToday } from "@/lib/use-client-values";
import type { getBooking } from "@/lib/availability";

type Booking = NonNullable<ReturnType<typeof getBooking>>;
type Availability = { date: string; times: string[]; error?: string };
const endpoint = "/api/reservations/manage";
const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};
const button = "inline-flex min-h-11 items-center justify-center rounded-full bg-champagne px-5 py-3 text-center text-sm font-medium text-night enabled:hover:bg-champagne-2 disabled:cursor-not-allowed disabled:bg-pearl/10 disabled:text-pearl/40";
const secondary = "inline-flex min-h-11 items-center justify-center rounded-full border border-pearl/25 px-5 py-3 text-center text-sm hover:border-pearl disabled:opacity-40";
const input = "mt-2 block min-h-12 w-full min-w-0 max-w-full rounded-xl border border-pearl/20 bg-night px-3 py-3 text-base [color-scheme:dark] sm:px-4";

export function ManageBooking() {
  const token = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
  const valid = token !== null && /^[\w-]{43}$/.test(token);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-9 pb-20 sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
      <h1 className="font-display text-4xl leading-tight text-balance sm:text-5xl">Manage your booking</h1>
      {valid ? (
        <>
          <a href="/reserve/manage" className="mt-2 inline-flex min-h-11 items-center text-sm text-champagne underline-offset-4 hover:underline">
            Find another booking
          </a>
          <BookingDetails key={token} token={token} />
        </>
      ) : token === null ? (
        <p className="mt-5 text-mist" role="status">
          Loading booking…
        </p>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
          <div className="min-w-0">
            <p className="mt-3 max-w-xl text-base leading-relaxed text-mist">
              Move your table to another evening, change the time or cancel — all from your private booking link.
            </p>
            <BookingLookup />
          </div>
          <ManageAside />
        </div>
      )}
    </section>
  );
}

const onlineActions = [
  { title: "Change the date or time", body: `Pick any open slot in the next ${BOOKING_DAYS} days.` },
  { title: "Cancel your table", body: "Online until the change window below closes." },
  { title: "Add it to your calendar", body: "Download a calendar file with the details." },
];

function ManageAside() {
  return (
    <aside aria-label="About managing a booking" className="min-w-0 lg:mt-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-pearl/10">
        <Image
          src="/onyx-river-dining.webp"
          alt="A candlelit table for two by the windows of the Level 61 dining room at dusk"
          fill
          sizes="(max-width: 1024px) 100vw, 24rem"
          className="object-cover object-[62%_57%]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-night/85 via-night/10 to-transparent" />
        <p className="absolute bottom-4 left-4 font-display text-xl text-pearl">Your table, your terms.</p>
      </div>

      <h2 className="mt-8 text-xs font-medium tracking-[0.14em] text-champagne uppercase">What you can do online</h2>
      <ul className="mt-4 space-y-4">
        {onlineActions.map((action, index) => (
          <li key={action.title} className="flex gap-3.5">
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full border border-champagne/40 text-xs text-champagne tabular-nums">
              {index + 1}
            </span>
            <span>
              <span className="block text-sm font-medium text-pearl">{action.title}</span>
              <span className="mt-0.5 block text-sm text-mist">{action.body}</span>
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-8 space-y-3 border-t border-pearl/10 pt-6 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-mist">Online changes close</dt>
          <dd className="text-right text-pearl">{bookingChangeHours("indoor")} hours before</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-mist">The Orchid private room</dt>
          <dd className="text-right text-pearl">{bookingChangeHours("vip")} hours before</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-mist">Running late</dt>
          <dd className="text-right text-pearl">Table held 15 minutes</dd>
        </div>
      </dl>

      <p className="mt-6 text-sm text-mist">
        Changing the party size or experience? Email us at
        <a href={`mailto:${restaurant.email}`} className="flex min-h-11 w-fit max-w-full items-center break-words text-champagne underline-offset-4 hover:underline">
          {restaurant.email}
        </a>
      </p>
    </aside>
  );
}

function BookingLookup() {
  const saved = useSavedBookings();
  const [message, setMessage] = useState("");
  return (
    <>
      {saved.length > 0 && (
        <section aria-labelledby="saved-bookings-title" className="mt-6 rounded-2xl border border-champagne/25 bg-night-2 p-5 sm:p-6">
          <h2 id="saved-bookings-title" className="text-xl font-semibold tracking-tight sm:text-2xl">Saved in this browser</h2>
          <ul className="mt-3 divide-y divide-pearl/10">
            {saved.map((entry) => (
              <li key={entry.code} className="flex items-center justify-between gap-x-4 py-2">
                <a href={entry.managePath} className="group flex min-h-11 min-w-0 flex-col justify-center py-1">
                  {entry.date && entry.time ? (
                    <>
                      <span className="text-sm text-pearl group-hover:text-champagne">
                        {weekday(entry.date)} {dayNum(entry.date)} {monthShort(entry.date)} · {entry.time}
                        {entry.cancelled && <span className="ml-2 text-rose">Cancelled</span>}
                      </span>
                      <span className="text-xs text-mist">
                        {experiences.find((option) => option.id === entry.experience)?.short ?? "Booking"} · {entry.code}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-champagne underline-offset-4 group-hover:underline">{entry.code}</span>
                  )}
                </a>
                <button type="button" aria-label={`Remove ${entry.code} from this browser`} className="min-h-11 text-sm text-mist hover:text-pearl"
                  onClick={() => setMessage(removeSavedBooking(entry.code) ? "Saved link removed." : "Could not remove the saved link.")}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {message && <p className="mt-3 text-sm text-mist" role="status">{message}</p>}
      <RecoveryForm />
    </>
  );
}

function RecoveryForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function requestLink() {
    if (status === "sending") return;
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/reservations/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }
      setStatus("sent");
      setMessage("If this email matches any upcoming bookings, check your inbox or spam folder for a private link.");
    } catch (failure) {
      setStatus("error");
      setMessage(failure instanceof Error && failure.message
        ? failure.message
        : "Could not request a new link. Please try again.");
    }
  }

  return (
    <form className="mt-6 rounded-2xl border border-pearl/15 bg-night-2 p-5 sm:p-6" onSubmit={(event) => {
      event.preventDefault();
      void requestLink();
    }}>
      <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Find your booking link</h2>
      <p className="mt-2 text-sm text-mist">Use the email address you entered when booking.</p>
      <label className="mt-5 block text-sm" htmlFor="recovery-email">Email address</label>
      <input id="recovery-email" type="email" autoComplete="email" inputMode="email" required
        maxLength={254} className={input} value={email} disabled={status === "sending"}
        onChange={(event) => {
          setEmail(event.target.value);
          setStatus("idle");
          setMessage("");
        }}
      />
      <button type="submit" className={`mt-4 w-full sm:w-auto ${button}`} disabled={status === "sending"}>
        {status === "sending" ? "Requesting…" : status === "sent" ? "Request again" : "Email me a new link"}
      </button>
      {message && <p className={`mt-4 text-sm ${status === "error" ? "text-rose" : "text-pearl/85"}`} role="status">{message}</p>}
      <p className="mt-5 text-sm text-mist">
        Booked without an email? Use the private link from your confirmation page, or save it in this browser next time you book.
      </p>
    </form>
  );
}

const summaryOf = (booking: Booking) => ({
  date: booking.date,
  time: booking.time,
  experience: booking.experience,
  cancelled: booking.cancelled,
});

function BookingDetails({ token }: { token: string }) {
  const today = useToday();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [datePick, setDate] = useState("");
  const [timePick, setTime] = useState("");
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [retry, setRetry] = useState(0);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const endDate = today ? lastBookingDate(today) : undefined;
  const dateAllowed = Boolean(today && isDateInBookingWindow(datePick, today));
  const editDate = datePick || (today && isDateInBookingWindow(booking?.date, today) ? booking.date : "");

  useEffect(() => {
    if (datePick && !dateAllowed) return;
    const controller = new AbortController();
    const headers = { Authorization: `Bearer ${token}` };

    fetch(`${endpoint}${datePick ? `?date=${encodeURIComponent(datePick)}` : ""}`, { headers, signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setBooking(data.booking);
        refreshSavedBooking(data.booking.code, summaryOf(data.booking));
        setAvailability({ date: datePick || data.booking.date, times: data.slots });
      })
      .catch((failure: Error) => {
        if (controller.signal.aborted) return;
        setAvailability({ date: datePick, times: [], error: failure.message || "Could not load booking. Try again." });
      });
    return () => controller.abort();
  }, [token, datePick, dateAllowed, retry]);

  const times = availability?.date === editDate ? availability.times : [];
  const availabilityError = availability?.date === datePick ? availability.error : undefined;
  const selectedTime = timePick || (editDate === booking?.date ? booking.time : "");
  const hasChange = Boolean(booking && (editDate !== booking.date || selectedTime !== booking.time));

  async function update(cancel: boolean) {
    if (pending || (!cancel && (!hasChange || !times.includes(selectedTime)))) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: cancel ? "DELETE" : "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: cancel ? undefined : JSON.stringify({ date: editDate, time: selectedTime }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Could not update booking. Try again.");
        setRetry((attempt) => attempt + 1);
        return;
      }
      setBooking(data.booking);
      refreshSavedBooking(data.booking.code, summaryOf(data.booking));
      setDate("");
      setTime("");
      setConfirmCancel(false);
      setMessage(cancel ? "Your booking has been cancelled." : "Your booking time has been updated.");
      setRetry((attempt) => attempt + 1);
    } catch {
      setError("Could not reach The Onyx. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (!booking) {
    return (
      <div className="mt-5">
        <p className="text-mist" role="status">{availabilityError || "Loading booking…"}</p>
        {availabilityError && (
          <>
            <button type="button" className={`mt-4 ${secondary}`} onClick={() => setRetry((attempt) => attempt + 1)}>
              Try again
            </button>
            <BookingLookup />
          </>
        )}
      </div>
    );
  }

  const experience = experiences.find((option) => option.id === booking.experience)!;
  const zone = zones.find((option) => option.id === booking.zone)!;
  const newTotal = bookingPrice(experience, zone, editDate || null, booking.adults, booking.children);
  const details = [
    ["Experience", experience.name],
    ["Seating", zone.name],
    ["Guests", guestLabel(booking.adults, booking.children)],
    ["Date and time", `${longDate(booking.date)}, ${booking.time} (Bangkok time)`],
    ["Estimated total", booking.total === null ? experience.price.label : `${thb(booking.total)} net`],
  ];

  return (
    <div className="mt-6 grid gap-5 sm:mt-8 lg:grid-cols-2 lg:items-start lg:gap-x-8">
      <section className="min-w-0 rounded-2xl border border-pearl/15 bg-night-2 p-4 sm:p-6" aria-label="Reservation details">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <p className={`text-sm ${booking.cancelled ? "text-rose" : "text-jade"}`}>
              {booking.cancelled ? "Cancelled" : "Confirmed"}
            </p>
            <p className="mt-3 text-xs text-mist">Booking reference</p>
            <p className="mt-1 select-all font-medium tracking-wider text-champagne">{booking.code}</p>
          </div>
          <button type="button" className={secondary} onClick={async () => {
            try {
              await navigator.clipboard.writeText(booking.code);
              setCopyStatus("Booking reference copied.");
            } catch {
              setCopyStatus("Select the booking reference to copy it.");
            }
          }}>
            Copy reference
          </button>
          {copyStatus && <p className="w-full text-xs text-mist" role="status">{copyStatus}</p>}
        </div>
        <dl className="mt-4 divide-y divide-pearl/10 border-t border-pearl/10 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[minmax(5rem,0.75fr)_minmax(0,1fr)] items-baseline gap-3 py-3 last:pb-0">
              <dt className="text-mist">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
        {message && <p className="mt-4 text-sm text-jade" role="status">{message}</p>}
        {!booking.cancelled && (
          <button type="button" className="mt-3 min-h-11 text-sm text-champagne underline-offset-4 hover:underline"
            onClick={() => downloadBookingCalendar(booking)}>
            Add to calendar
          </button>
        )}
      </section>

      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {booking.canManage ? (
          <div className="space-y-4">
            <form
              className="rounded-2xl border border-pearl/15 bg-night-2 p-4 sm:p-6"
              onSubmit={(event) => { event.preventDefault(); void update(false); }}
            >
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Change date or time</h2>
              <p className="mt-2 text-sm text-mist">
                Change or cancel online up to {bookingChangeHours(zone.id)} hours ahead.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="manage-date" className="text-sm">Date</label>
                  <input id="manage-date" className={input} type="date" required min={today ?? undefined} max={endDate}
                    value={editDate} disabled={pending || !today} aria-describedby="manage-window"
                    aria-invalid={Boolean(datePick && !dateAllowed)}
                    onChange={(event) => {
                      if (!event.target.value) return;
                      setDate(event.target.value);
                      setTime("");
                      setError("");
                      setMessage("");
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="manage-time" className="text-sm">Time in Bangkok</label>
                  <select id="manage-time" className={`select ${input} pr-11 sm:pr-11`} value={times.includes(selectedTime) ? selectedTime : ""} required disabled={!times.length || pending}
                    onChange={(event) => { setTime(event.target.value); setMessage(""); }}
                  >
                    <option value="">Choose a time</option>
                    {times.map((time) => <option key={time} value={time}>{time}</option>)}
                  </select>
                </div>
              </div>
              <p id="manage-window" className="mt-3 text-xs text-mist">
                {endDate ? `Choose a date through ${longDate(endDate)}.` : `Choose a date in the ${BOOKING_DAYS}-day booking window.`}
              </p>
              <p className="mt-4 min-h-5 text-sm text-mist" role="status">
                {datePick && !dateAllowed ? "Choose a date within the booking window." : !editDate ? "Choose a date to see available times." : availabilityError || (
                  availability?.date !== editDate ? "Checking times…" : !times.length ? "No times available on this date."
                    : newTotal !== null ? `Estimated total ${thb(newTotal)} net` : experience.price.label
                )}
                {availabilityError && editDate && (!datePick || dateAllowed) && (
                  <button type="button" className="ml-2 text-champagne underline underline-offset-4" onClick={() => setRetry((attempt) => attempt + 1)}>Try again</button>
                )}
              </p>
              <button className={`mt-4 w-full sm:w-auto ${button}`} type="submit" disabled={pending || !hasChange || !times.includes(selectedTime)}>
                {pending && !confirmCancel ? "Saving…" : "Save new time"}
              </button>
            </form>
            {confirmCancel ? (
              <section className="rounded-2xl border border-rose/40 p-5" aria-labelledby="cancel-title">
                <h2 id="cancel-title" className="text-xl font-semibold tracking-tight">Cancel this reservation?</h2>
                <p className="mt-2 text-sm text-mist">The table will become available to other guests.</p>
                <div className="mt-4 grid gap-3 sm:flex sm:flex-wrap">
                  <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-full bg-rose px-5 py-3 text-sm font-medium text-night disabled:opacity-40" disabled={pending} onClick={() => void update(true)}>{pending ? "Cancelling…" : "Confirm cancellation"}</button>
                  <button type="button" className={secondary} disabled={pending} onClick={() => setConfirmCancel(false)}>Keep booking</button>
                </div>
              </section>
            ) : (
              <button type="button" className={`w-full sm:w-auto ${secondary}`} disabled={pending} onClick={() => setConfirmCancel(true)}>Cancel booking</button>
            )}
          </div>
        ) : booking.cancelled ? (
          <Link className={`w-full sm:w-auto ${button}`} href="/reserve">Book another table</Link>
        ) : (
          <p className="rounded-2xl border border-pearl/15 bg-night-2 p-4 text-sm text-mist sm:p-6">Online changes close {bookingChangeHours(zone.id)} hours before your reservation. We hold your table for 15 minutes if you&apos;re running late.</p>
        )}
        {error && <p className="mt-4 text-sm text-rose" role="alert">{error}</p>}
      </div>

      {!booking.cancelled && (
        <section aria-labelledby="arrival-title" className="rounded-2xl border border-pearl/15 bg-night-2 p-4 sm:p-6 lg:col-start-1">
          <h2 id="arrival-title" className="text-xl font-semibold tracking-tight sm:text-2xl">Getting here</h2>
          <address className="mt-3 space-y-1 text-sm text-pearl/85 not-italic">
            {restaurant.address.map((line) => <p key={line}>{line}</p>)}
          </address>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-mist">Lift</dt><dd>{restaurant.lift}</dd></div>
            <div><dt className="text-mist">Parking</dt><dd>{restaurant.parking}</dd></div>
          </dl>
          <a href={restaurant.mapHref} target="_blank" rel="noreferrer" className={`mt-5 w-full sm:w-auto ${secondary}`}>
            Open in Google Maps
          </a>
        </section>
      )}
    </div>
  );
}
