"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookingCalendar } from "./booking-calendar";
import { downloadBookingCalendar } from "@/lib/booking-calendar-file";
import {
  allergens,
  bookingChangeHours,
  bookingPrice,
  experiences,
  guestLabel,
  MAX_GUESTS,
  occasions,
  priceFor,
  restaurant,
  runsOn,
  sunsetTimes,
  thb,
  zones,
  type Experience,
  type ExperienceId,
  type Zone,
  type ZoneId,
} from "@/lib/data";
import { BOOKING_DAYS, datesFrom, dayNum, longDate, monthShort, relativeLabel } from "@/lib/dates";
import { useAvailability } from "@/lib/use-availability";
import { useBookingCalendar } from "@/lib/use-booking-calendar";
import { useSearch, useToday } from "@/lib/use-client-values";
import { saveBooking, useSavedBookings } from "@/lib/saved-bookings";

type Details = {
  name: string;
  phone: string;
  email: string;
  allergies: string[];
  allergyNote: string;
  occasion: string | null;
  note: string;
};

type Confirmation = {
  code: string;
  date: string;
  time: string;
  zone: ZoneId;
  experience: ExperienceId;
  adults: number;
  children: number;
  name: string;
  managePath: string;
  emailStatus: "sent" | "unavailable" | "skipped";
};

const minuteOfDay = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const sampleContact = { name: "Alex Demo", phone: "0000000000" };

export function BookingFlow() {
  const today = useToday() ?? "";
  const search = useSearch();
  const q = useMemo(() => new URLSearchParams(search), [search]);
  const detailsRequested = q.get("step") === "details";
  const demoRequested = q.get("demo") === "1";
  const dates = useMemo(() => (today ? datesFrom(today, BOOKING_DAYS) : []), [today]);

  // Explicit picks win; until then fall back to deep-link params, then sensible defaults.
  const [expPick, setExperience] = useState<ExperienceId | null>(null);
  const [adultsPick, setAdults] = useState<number | null>(null);
  const [childrenPick, setChildren] = useState<number | null>(null);
  const [zonePick, setZone] = useState<ZoneId | null>(null);
  const [datePick, setDate] = useState<string | null>(null);
  const [timePick, setTime] = useState<string | null | undefined>(undefined);
  const [stepPick, setStep] = useState<1 | 2 | null>(null);
  const step = stepPick ?? 1;
  const [notice, setNotice] = useState<string | null>(null);
  const [details, setDetails] = useState<Details>({
    name: "",
    phone: "",
    email: "",
    allergies: [],
    allergyNote: "",
    occasion: null,
    note: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [demoStatus, setDemoStatus] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const requestToken = useRef<string | null>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const focusStep = useRef<"step" | "time" | null>(null);

  const qExp = q.get("experience") as ExperienceId | null;
  const qZone = q.get("zone") as ZoneId | null;
  const experienceId: ExperienceId =
    expPick ?? (qExp && experiences.some((e) => e.id === qExp) ? qExp : qZone === "rooftop" ? "bar" : "buffet");
  const exp = experiences.find((e) => e.id === experienceId)!;
  const allowsChildren = exp.id !== "bar";

  const qAdults = Number(q.get("adults"));
  const qChildren = Number(q.get("children"));
  const adults = adultsPick ?? (Number.isInteger(qAdults) && qAdults >= 1 && qAdults <= MAX_GUESTS ? qAdults : 2);
  const maxChildren = MAX_GUESTS - adults;
  const children = allowsChildren
    ? Math.min(maxChildren, childrenPick ?? (Number.isInteger(qChildren) && qChildren >= 0 ? qChildren : 0))
    : 0;
  const party = adults + children;

  const zoneOptions = zones.filter((z) => z.serves.includes(exp.id));
  const eligibleZones = zoneOptions.filter((z) => party >= z.party[0] && party <= z.party[1]);
  const zoneCandidate = zonePick ?? qZone;
  const zone: ZoneId = (eligibleZones.find((z) => z.id === zoneCandidate) ?? eligibleZones[0] ?? zoneOptions[0]).id;
  const zoneInfo = zones.find((z) => z.id === zone)!;
  const fits = party >= zoneInfo.party[0] && party <= zoneInfo.party[1];

  const qDate = q.get("date");
  const dateCandidate = datePick ?? qDate;
  const date =
    dateCandidate && dates.includes(dateCandidate) && runsOn(exp, dateCandidate)
      ? dateCandidate
      : (dates.find((d) => runsOn(exp, d)) ?? null);

  const { slots, previewSlots, alternatives, closed, error, refresh } = useAvailability(date, zone, exp.id, party);
  const calendar = useBookingCalendar(today, exp.id, party, eligibleZones.length > 0);

  // Drop a chosen time that has filled up (or doesn't exist for this experience) and say why.
  const requested = timePick === undefined ? q.get("time") : timePick;
  const validForExp = requested ? exp.times.includes(requested) : false;
  const lost = Boolean(
    requested && validForExp && slots && !slots.some((s) => s.time === requested && s.tablesLeft > 0),
  );
  const time = requested && validForExp && !lost ? requested : null;
  const shownNotice = notice ?? (
    lost && timePick !== undefined
      ? `${requested} has just been booked in the ${zoneInfo.name.toLowerCase()}. Pick another time.`
      : lost
        ? `${requested} is full in the ${zoneInfo.name.toLowerCase()} that day. Pick another time.`
        : null
  );

  const total = bookingPrice(exp, zoneInfo, date, adults, children);
  const canContinue = Boolean(date && time && fits && slots && !notice);
  const noSlots = Boolean(slots?.length && slots.every((slot) => slot.tablesLeft === 0));
  const nightUnavailable = date && (calendar.days?.[date] === "full" || calendar.days?.[date] === "closed");
  const selectedIndex = date ? dates.indexOf(date) : 0;
  const nearbyDates = nightUnavailable
    ? dates.map((day, index) => ({ day, distance: Math.abs(index - selectedIndex) }))
        .filter(({ day }) => calendar.days?.[day] === "open" || calendar.days?.[day] === "few")
        .sort((a, b) => a.distance - b.distance || b.day.localeCompare(a.day))
        .slice(0, 3)
    : [];
  const offerAlternatives = Boolean(shownNotice || noSlots || !fits);
  const reference = minuteOfDay(requested ?? exp.times[0]);
  const nearest = (a: { time: string }, b: { time: string }) =>
    Math.abs(minuteOfDay(a.time) - reference) - Math.abs(minuteOfDay(b.time) - reference);
  const nearbyTimes = offerAlternatives
    ? (slots ?? []).filter((slot) => slot.tablesLeft > 0 && slot.time !== requested).sort(nearest).slice(0, 2)
        .map((slot) => ({ time: slot.time, zone }))
    : [];
  const otherZones = offerAlternatives
    ? zones.flatMap((seating) => alternatives.filter((slot) => slot.zone === seating.id).sort(nearest).slice(0, 1))
        .sort(nearest).slice(0, 2)
    : [];
  const suggestions = [...nearbyTimes, ...otherZones];

  const edited = [expPick, adultsPick, childrenPick, zonePick, datePick].some((pick) => pick !== null) || timePick !== undefined;
  // Continue to details after live availability confirms the requested time.
  const openingDetails = stepPick === null && !edited && detailsRequested;
  if (openingDetails && (slots || error)) {
    const ready = canContinue && !error && date === qDate && zone === qZone;
    setStep(ready ? 2 : 1);
    if (ready && demoRequested) {
      setDetails((current) => ({
        ...current,
        name: current.name.trim() ? current.name : sampleContact.name,
        phone: current.phone.trim() ? current.phone : sampleContact.phone,
      }));
      setDemoStatus("Sample contact details are filled in. Confirm when you’re ready.");
    }
  }

  useEffect(() => {
    if (!edited || !today || !date) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("step");
    url.searchParams.delete("demo");
    const selection = { experience: experienceId, adults: String(adults), children: String(children), date, zone };
    for (const [key, value] of Object.entries(selection)) url.searchParams.set(key, value);
    if (time) url.searchParams.set("time", time);
    else url.searchParams.delete("time");
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [edited, today, date, experienceId, adults, children, zone, time]);

  useEffect(() => {
    const target = focusStep.current;
    focusStep.current = null;
    if (target === "time") {
      document.getElementById("h-time")?.focus();
    } else if (target === "step" || (step === 2 && detailsRequested)) {
      stepHeading.current?.focus({ preventScroll: true });
    }
  }, [step, detailsRequested]);

  const goToStep = (next: 1 | 2, focus: "step" | "time" = "step") => {
    if (step === next) return;
    focusStep.current = focus;
    setStep(next);
    if (focus === "step") window.scrollTo({ top: 0, behavior: "instant" });
  };

  const resetTime = () => {
    setTime(null);
    setNotice(null);
  };

  function chooseDate(next: string) {
    if (next === date) return;
    setDate(next);
    resetTime();
  }

  const choose = <K extends keyof Details>(key: K, value: Details[K]) => {
    setDetails((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  function fillDemoDetails() {
    const fields = [];
    if (!details.name.trim()) {
      choose("name", sampleContact.name);
      fields.push("name");
    }
    if (!details.phone.trim()) {
      choose("phone", sampleContact.phone);
      fields.push("mobile number");
    }
    setDemoStatus(fields.length ? `Sample ${fields.join(" and ")} filled in.` : "Your existing contact details are already filled in.");
  }

  async function submit() {
    if (submitting) return;
    if (!time || !date || !canContinue) {
      goToStep(1);
      return;
    }
    const local: Record<string, string> = {};
    if (details.name.trim().length < 2) local.name = "Enter the name the booking should be under.";
    if (details.phone.replace(/\D/g, "").length < 9) local.phone = "Enter a mobile number we can reach on the day.";
    if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email))
      local.email = "Check the email address, or leave it blank.";
    if (Object.keys(local).length) {
      setErrors(local);
      document.getElementById(`f-${Object.keys(local)[0]}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      requestToken.current ??= Array.from(crypto.getRandomValues(new Uint8Array(32)),
        (byte) => byte.toString(16).padStart(2, "0")).join("");
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, experience: exp.id, date, time, zone, adults, children, requestToken: requestToken.current }),
      });
      const data = await res.json();
      if (!res.ok && data.errors?.time) {
        goToStep(1, "time");
        setTime(res.status === 409 ? time : null);
        setNotice(data.errors.time);
        refresh();
        calendar.refresh();
        return;
      }
      if (!res.ok) {
        setErrors(data.errors ?? { form: "We couldn't save your booking. Please try again." });
        return;
      }
      setConfirmation(data);
      window.scrollTo({ top: 0 });
    } catch {
      setErrors({ form: "You seem to be offline. Your details are still here; try again when you're connected." });
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) return <Confirmed c={confirmation} details={details} />;

  const goToDetails = () => goToStep(2);
  const mobileSummary = (
    <div className="min-w-0 flex-1 text-sm leading-snug">
      <p>{exp.short}, {party} {party === 1 ? "guest" : "guests"}</p>
      <p className="text-mist">
        {date ? `${relativeLabel(date, today)} ${dayNum(date)} ${monthShort(date)}` : "Choose a day"}
        {time ? `, ${time}` : ", choose a time"}
      </p>
      <p className="text-champagne tabular-nums">{total === null ? exp.price.label : `Est. ${thb(total)}`}</p>
      {zoneInfo.minimumSpend && <p className="text-xs text-mist">Min. spend {thb(zoneInfo.minimumSpend)}</p>}
    </div>
  );

  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-14 lg:px-8">
        <h1 className="font-display text-4xl sm:text-5xl">Book a table</h1>
        <p className="mt-3 max-w-xl text-mist">
          Table times update as other guests book. Pay at the restaurant. Private room deposits are arranged by phone.
        </p>
      </header>

      <div className={`mx-auto grid max-w-7xl gap-8 px-4 pt-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10 lg:px-8 lg:pb-24 xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-14 ${step === 1 ? "pb-36" : "pb-16"}`}>
        <div className="min-w-0">
          <ol className="flex flex-wrap gap-x-4 text-sm sm:gap-x-6" aria-label="Booking steps">
            {["Your evening", "Your details"].map((label, i) => {
              const n = (i + 1) as 1 | 2;
              const active = step === n;
              return (
                <li key={label}>
                  <button
                    type="button"
                    disabled={n === 2 && !canContinue}
                    onClick={() => goToStep(n)}
                    aria-current={active ? "step" : undefined}
                    className={`flex min-h-11 items-center gap-2 disabled:cursor-not-allowed ${active ? "text-pearl" : "text-mist"}`}
                  >
                    <span
                      className={`grid size-7 place-items-center rounded-full border text-xs ${
                        active ? "border-champagne bg-champagne text-night" : "border-pearl/30"
                      }`}
                    >
                      {n}
                    </span>
                    {label}
                  </button>
                </li>
              );
            })}
          </ol>

          {step === 1 ? (
            <div className="mt-6 space-y-9 sm:mt-8 sm:space-y-12">
              {/* Experience */}
              <section aria-labelledby="h-exp">
                <h2 id="h-exp" ref={stepHeading} tabIndex={-1} className="text-xl font-semibold tracking-tight focus:outline-none sm:text-2xl">
                  What are you booking?
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-labelledby="h-exp">
                  {experiences.map((e) => {
                    const on = e.id === exp.id;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => {
                          setExperience(e.id);
                          resetTime();
                        }}
                        className={`flex items-center gap-4 rounded-2xl border p-3 text-left transition-colors sm:flex-col sm:items-stretch ${
                          on ? "border-champagne bg-champagne/10" : "border-pearl/15 hover:border-pearl/40"
                        }`}
                      >
                        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl sm:aspect-[16/10] sm:size-auto">
                          <Image src={e.image} alt="" fill loading="eager" sizes="(max-width: 640px) 64px, 240px" className="object-cover" />
                        </div>
                        <div className="min-w-0 sm:px-1 sm:pb-1">
                          <span className="block text-base leading-tight font-semibold sm:text-lg">{e.short}</span>
                          <span className="mt-1 block text-sm text-mist">
                            {e.price.adult ? `${thb(priceFor(e, date))} ${e.price.label}` : e.price.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Guests */}
              <section aria-labelledby="h-guests">
                <h2 id="h-guests" className="text-xl font-semibold tracking-tight sm:text-2xl">
                  How many guests?
                </h2>
                <div className="mt-5 divide-y divide-pearl/10 rounded-2xl border border-pearl/15">
                  <Stepper
                    label="Adults"
                    hint={exp.id === "bar" ? "18 and over" : "12 and over"}
                    value={adults}
                    min={1}
                    max={MAX_GUESTS - children}
                    onChange={(n) => {
                      setAdults(n);
                      setNotice(null);
                    }}
                  />
                  {allowsChildren ? (
                    <Stepper
                      label="Children"
                      hint={`Ages 4–11, ${thb(exp.price.child ?? 0)} each. Under-4s eat free; mention them in the note.`}
                      value={children}
                      min={0}
                      max={maxChildren}
                      onChange={(n) => {
                        setChildren(n);
                        setNotice(null);
                      }}
                    />
                  ) : (
                    <p className="px-5 py-4 text-sm text-mist">The Sky Deck is for guests 18 and over.</p>
                  )}
                </div>
                <p className="mt-3 text-sm text-mist">
                  More than {MAX_GUESTS}?{" "}
                  <Link href="/events#enquiry" className="text-champagne underline-offset-4 hover:underline">
                    Send an event enquiry
                  </Link>{" "}
                  and our events team will plan it with you.
                </p>
              </section>

              <section aria-labelledby="h-date">
                <h2 id="h-date" className="scroll-mt-24 text-xl font-semibold tracking-tight sm:text-2xl">
                  Which day?
                </h2>
                <p className="mt-2 text-sm text-mist">Reservations open for {BOOKING_DAYS} days, including today. Times are in Bangkok.</p>
                <BookingCalendar dates={dates} today={today} selected={date} experience={exp} days={calendar.days}
                  fits={eligibleZones.length > 0} error={calendar.error} onSelect={chooseDate} onRetry={calendar.refresh} />
                {nightUnavailable && (
                  <div className="mt-4 rounded-2xl border border-pearl/15 bg-night-2 p-4">
                    <h3 className="text-lg font-semibold tracking-tight">Nearest available dates</h3>
                    <p className="mt-1 text-sm text-mist">
                      {nearbyDates.length
                        ? "There are no tables for your group that evening."
                        : `There are no other tables for your group in the ${BOOKING_DAYS}-day booking window.`}
                    </p>
                    {nearbyDates.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {nearbyDates.map(({ day }) => (
                          <button key={day} type="button" onClick={() => chooseDate(day)}
                            className="min-h-11 rounded-xl border border-pearl/20 px-4 text-sm text-champagne hover:border-champagne">
                            {longDate(day)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {exp.price.weekend && (
                  <p className="mt-3 text-sm text-mist">
                    Fridays to Sundays are the seafood grand buffet at {thb(exp.price.weekend)} per adult.
                  </p>
                )}
              </section>

              <section aria-labelledby="h-zone">
                <h2 id="h-zone" className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Where would you like to sit?
                </h2>
                <div
                  className={`mt-5 grid gap-3 ${zoneOptions.length > 1 ? "md:grid-cols-2 2xl:grid-cols-3" : "max-w-lg"}`}
                  role="radiogroup"
                  aria-labelledby="h-zone"
                >
                  {zoneOptions.map((z) => {
                    const on = z.id === zone;
                    const ok = eligibleZones.includes(z);
                    const price = bookingPrice(exp, z, date, adults, children);
                    const rate = z.depositRate ?? 0;
                    const deposit = price !== null && rate > 0 ? Math.round(price * rate) : null;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={`${z.name}, ${ok ? `parties of ${z.party[0]}–${z.party[1]}` : `not for ${party} guests`}`}
                        aria-describedby={`zone-terms-${z.id}`}
                        onClick={() => {
                          if (on) return;
                          setZone(z.id);
                          resetTime();
                        }}
                        className={`grid grid-cols-[4.25rem_minmax(0,1fr)] items-start gap-3 rounded-2xl border bg-night-2 p-3 text-left transition-colors md:flex md:flex-col md:p-0 ${
                          on ? "border-champagne" : "border-pearl/15 hover:border-champagne"
                        }`}
                      >
                        <div className="relative aspect-square w-full overflow-hidden rounded-xl md:aspect-[16/8] md:rounded-b-none">
                          <Image
                            src={z.image}
                            alt=""
                            fill
                            sizes="(max-width: 767px) 68px, (max-width: 1535px) 35vw, 22vw"
                            className={`object-cover ${ok ? "" : "opacity-45 grayscale"}`}
                          />
                        </div>
                        <div className="min-w-0 md:px-4 md:pb-4">
                          <span className="block text-base leading-tight font-semibold sm:text-lg">{z.name}</span>
                          <span className={`mt-1 block text-xs ${ok ? "text-mist" : "text-amber"}`}>
                            {ok ? `Parties of ${z.party[0]}–${z.party[1]}` : `Not for ${party} guests (fits ${z.party[0]}–${z.party[1]})`}
                          </span>
                          <span id={`zone-terms-${z.id}`} className="mt-2 block text-xs leading-relaxed text-pearl/80">
                            <span className="block">{z.description}</span>
                            {z.note && <span className="mt-1 block text-champagne">{z.note}</span>}
                            {z.minimumSpend && deposit !== null && (
                              <span className="mt-1 block text-champagne">
                                <span className="block">Minimum spend {thb(z.minimumSpend)} net</span>
                                <span className="block">Estimated deposit {thb(deposit)} ({Math.round(rate * 100)}%), arranged by phone</span>
                                <span className="block">Change or cancel online up to {bookingChangeHours(z.id)} hours ahead</span>
                              </span>
                            )}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Time */}
              <section aria-labelledby="h-time">
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                  <h2 id="h-time" tabIndex={-1} className="scroll-mt-24 text-xl font-semibold tracking-tight focus:outline-none sm:text-2xl">
                    Pick a time
                  </h2>
                  {date && fits && !previewSlots && !error && (
                    <p className="text-xs text-mist" role="status">Checking tables…</p>
                  )}
                </div>
                <p className="mt-2 text-sm text-mist">{exp.duration}.</p>

                {!fits ? (
                  <p className="mt-5 rounded-xl border border-pearl/15 px-4 py-4 text-sm text-pearl/80">
                    The {zoneInfo.name.toLowerCase()} seats parties of {zoneInfo.party[0]}–{zoneInfo.party[1]}. Change
                    the number of guests or choose another area.
                  </p>
                ) : closed ? (
                  <p className="mt-5 text-sm text-pearl/80">
                    The {exp.short.toLowerCase()} doesn&apos;t run that day. Choose another day.
                  </p>
                ) : (
                  <>
                    <div
                      className="mt-5 grid grid-cols-4 gap-2 xl:grid-cols-7"
                      role="radiogroup"
                      aria-label="Times"
                      aria-busy={!slots && !error}
                    >
                      {exp.times.map((slotTime) => {
                        const slot = previewSlots?.find((s) => s.time === slotTime);
                        const on = slotTime === time;
                        const disabled = !slots || !slot || slot.status === "past";
                        const unavailable = !slot?.tablesLeft;
                        const sunset = sunsetTimes.includes(slotTime);
                        const status = !slot
                          ? error ? "Unavailable" : "Checking…"
                          : slot.status === "past"
                            ? "Passed"
                            : slot.status === "full"
                              ? "Full"
                              : slot.tablesLeft === 1
                                ? "Last table"
                                : slot.status === "few"
                                  ? `${slot.tablesLeft} left`
                                  : "Available";
                        return (
                          <button
                            key={slotTime}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            disabled={disabled}
                            aria-label={`${slotTime}, ${status}${slot?.status === "full" ? ", show alternatives" : ""}${sunset && !unavailable ? ", sunset view" : ""}`}
                            onClick={() => {
                              setTime(slotTime);
                              setNotice(slot?.status === "full" ? `${slotTime} is full in the ${zoneInfo.name.toLowerCase()}.` : null);
                            }}
                            className={`grid min-h-[4.5rem] grid-rows-[1.5rem_1rem_0.875rem] content-center rounded-xl border text-center transition-colors disabled:cursor-not-allowed ${
                              on
                                ? "border-champagne bg-champagne text-night"
                                : unavailable
                                  ? "border-pearl/5 text-pearl/25"
                                  : "border-pearl/20 hover:border-champagne"
                            }`}
                          >
                            <span className={`block text-lg font-medium tabular-nums ${slot && unavailable ? "line-through" : ""}`}>
                              {slotTime}
                            </span>
                            <span
                              key={slot ? "ready" : "pending"}
                              className={`block text-[11px] ${slot ? "booking-times-enter" : ""} ${
                                on ? "text-night/70" : slot?.status === "few" ? "text-champagne" : "text-mist"
                              }`}
                            >
                              {status}
                            </span>
                            {sunset && !unavailable && (
                              <span
                                className={`booking-times-enter text-[10px] ${
                                  on ? "text-night/75" : "text-amber"
                                }`}
                              >
                                Sunset
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
                {shownNotice && (
                  <p className="booking-times-enter mt-4 rounded-xl border border-rose/50 bg-rose/10 px-4 py-3 text-sm" role="alert">
                    {shownNotice}
                  </p>
                )}
                {error && (
                  <p className="booking-times-enter mt-4 text-sm text-amber" role="status">
                    {error}{" "}
                    <button type="button" onClick={refresh} className="underline underline-offset-4">Try again</button>
                  </p>
                )}

                {offerAlternatives && (
                  <div className="booking-times-enter mt-5 rounded-2xl border border-pearl/15 bg-night-2 p-4">
                    <h3 className="text-lg font-semibold tracking-tight">Other options for the same day</h3>
                    {suggestions.length > 0 ? (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {suggestions.map((option) => {
                          const seating = zones.find((item) => item.id === option.zone)!;
                          return (
                            <button
                              key={`${option.zone}-${option.time}`}
                              type="button"
                              className="rounded-xl border border-pearl/20 px-4 py-3 text-left text-sm hover:border-champagne"
                              onClick={() => {
                                setZone(option.zone);
                                setTime(option.time);
                                setNotice(null);
                              }}
                            >
                              <span className="block text-champagne tabular-nums">{option.time}</span>
                              <span>{seating.name}</span>
                              {seating.minimumSpend && <span className="block text-xs text-mist">Min. spend {thb(seating.minimumSpend)}</span>}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-mist">
                        {slots ? <>No other times fit this group on the selected date. <a href="#h-date" className="text-champagne underline">Check other dates</a>.</> : "Checking other available tables…"}
                      </p>
                    )}
                  </div>
                )}
              </section>
            </div>
          ) : (
            <form
              id="details-form"
              className="mt-6 space-y-8 sm:mt-8 sm:space-y-10"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <section aria-label="Booking summary" className="rounded-2xl border border-pearl/15 bg-night-2 p-4 lg:hidden">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold tracking-tight">Your booking</h2>
                  <button type="button" onClick={() => goToStep(1)}
                    className="-my-2 min-h-11 text-sm text-champagne underline-offset-4 hover:underline">
                    Change
                  </button>
                </div>
                {mobileSummary}
                <p className="mt-2 text-xs text-mist">{zoneInfo.name}</p>
              </section>
              <section aria-labelledby="h-contact" className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="h-contact" ref={stepHeading} tabIndex={-1} className="text-xl font-semibold tracking-tight focus:outline-none sm:text-2xl">Who is the booking for?</h2>
                  <button
                    type="button"
                    onClick={fillDemoDetails}
                    className="min-h-11 rounded-full border border-pearl/20 px-4 text-sm text-champagne hover:border-champagne"
                  >
                    Fill demo details
                  </button>
                </div>
                {demoStatus && <p className="text-sm text-mist" role="status">{demoStatus}</p>}
                <Field id="name" label="Full name" error={errors.name}>
                  <input
                    id="f-name"
                    autoComplete="name"
                    value={details.name}
                    onChange={(e) => choose("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "e-name" : undefined}
                    className={inputCls(errors.name)}
                  />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="phone" label="Mobile number" hint="So we can reach you about your booking." error={errors.phone}>
                    <input
                      id="f-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="08x xxx xxxx"
                      value={details.phone}
                      onChange={(e) => choose("phone", e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "e-phone" : "h-phone"}
                      className={inputCls(errors.phone)}
                    />
                  </Field>
                  <Field id="email" label="Email (optional)" hint="For your confirmation and private booking link." error={errors.email}>
                    <input
                      id="f-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={details.email}
                      onChange={(e) => choose("email", e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "e-email" : "h-email"}
                      className={inputCls(errors.email)}
                    />
                  </Field>
                </div>
              </section>

              <section aria-labelledby="h-allergy">
                <h2 id="h-allergy" className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Any allergies or diets?
                </h2>
                <p className="mt-2 text-sm text-mist">
                  Select all that apply to anyone at the table. The chef reads these before you arrive.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {allergens.map((a) => {
                    const on = details.allergies.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          choose("allergies", on ? details.allergies.filter((x) => x !== a.id) : [...details.allergies, a.id])
                        }
                        className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${
                          on ? "border-champagne bg-champagne text-night" : "border-pearl/20 hover:border-pearl/50"
                        }`}
                      >
                        {a.label}
                      </button>
                    );
                  })}
                </div>
                <label htmlFor="f-allergyNote" className="mt-6 block text-sm text-pearl/80">
                  Anything else the kitchen should know
                </label>
                <input
                  id="f-allergyNote"
                  value={details.allergyNote}
                  onChange={(e) => choose("allergyNote", e.target.value)}
                  placeholder="e.g. Severe peanut allergy, vegetarian, halal, pregnant"
                  className={`mt-2 ${inputCls()}`}
                />
                <Link
                  href={`/menu?tab=${exp.id}`}
                  target="_blank"
                  className="mt-3 inline-block text-sm text-champagne underline-offset-4 hover:underline"
                >
                  Check allergens on the menu (opens in a new tab)
                </Link>
              </section>

              <details className="group rounded-2xl border border-pearl/15 bg-night-2 p-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="text-xl font-semibold tracking-tight">Special occasion or notes</span>
                  <span className="text-lg text-champagne group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p id="h-occasion" className="mt-4 text-sm text-mist">Celebrating something?</p>
                <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="h-occasion">
                  {occasions.map((o) => {
                    const on = details.occasion === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => choose("occasion", on ? null : o.id)}
                        className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${
                          on ? "border-champagne bg-champagne text-night" : "border-pearl/20 hover:border-pearl/50"
                        }`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
                {details.occasion && (
                  <p className="mt-3 text-sm text-champagne" aria-live="polite">
                    {occasions.find((o) => o.id === details.occasion)?.hint}
                  </p>
                )}
                <label htmlFor="f-note" className="mt-6 block text-sm text-pearl/80">
                  Note for the restaurant (optional)
                </label>
                <textarea
                  id="f-note"
                  rows={3}
                  value={details.note}
                  onChange={(e) => choose("note", e.target.value)}
                  placeholder="Cake message, high chair, wheelchair access, a table by the window…"
                  className={`mt-2 resize-none ${inputCls()}`}
                />
              </details>

              {errors.form && (
                <p role="alert" className="rounded-xl border border-rose/50 bg-rose/10 px-4 py-3 text-sm">
                  {errors.form}
                </p>
              )}
              <div className="rounded-2xl border border-pearl/10 bg-night-2 p-5 text-sm leading-relaxed text-pearl/75">
                <p>
                  <span className="text-pearl">Dress code:</span> {restaurant.dressCode}
                </p>
                <p className="mt-2">
                  We hold tables for 15 minutes. You can change or cancel online up to {bookingChangeHours(zone)} hours
                  before your reservation.{zone === "vip" ? " We'll call about the 30% private room deposit." : ""}
                </p>
              </div>
              <div className="flex items-center gap-3 lg:hidden">
                <button type="button" onClick={() => goToStep(1)}
                  className="min-h-11 rounded-full border border-pearl/20 px-5 text-sm hover:border-champagne">
                  Back
                </button>
                <PrimaryButton step={2} canContinue={canContinue} submitting={submitting} onContinue={goToDetails} className="flex-1" />
              </div>
            </form>
          )}
        </div>

        {/* Summary: sticky sidebar on desktop */}
        <aside className="hidden lg:block" aria-label="Booking summary">
          <div className="top-28 rounded-2xl border border-pearl/15 bg-night-2 p-5 xl:p-6 [@media(min-height:700px)]:sticky">
            <h2 className="text-xl font-semibold tracking-tight">Your booking</h2>
            <Summary exp={exp} adults={adults} kids={children} date={date} time={time} zone={zoneInfo} total={total} />
            <PrimaryButton step={step} canContinue={canContinue} submitting={submitting} onContinue={goToDetails} className="mt-6 w-full" />
            {step === 2 && (
              <button type="button" onClick={() => goToStep(1)} className="mt-2 min-h-11 w-full text-sm text-mist hover:text-pearl">
                Change table or time
              </button>
            )}
            {step === 1 && !canContinue && <p className="mt-3 text-center text-xs text-mist">Select an available time to continue.</p>}
          </div>
        </aside>
      </div>

      {step === 1 && (
        <div data-bottom-bar="reservation" className="fixed inset-x-0 bottom-0 z-30 border-t border-pearl/10 bg-night/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            {mobileSummary}
            <PrimaryButton step={1} canContinue={canContinue} submitting={submitting} onContinue={goToDetails} />
          </div>
        </div>
      )}
    </>
  );
}

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const id = `stepper-${label.toLowerCase()}`;
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-5 sm:py-4">
      <div>
        <p id={id} className="font-medium">
          {label}
        </p>
        <p className="mt-0.5 text-xs leading-snug text-mist">{hint}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3" role="group" aria-labelledby={id}>
        <button
          type="button"
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label={`Fewer ${label.toLowerCase()}`}
          className="grid size-11 place-items-center rounded-full border border-pearl/25 text-lg transition-colors hover:border-pearl disabled:opacity-25"
        >
          −
        </button>
        <output className="w-7 text-center text-lg font-semibold tabular-nums" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label={`More ${label.toLowerCase()}`}
          className="grid size-11 place-items-center rounded-full border border-pearl/25 text-lg transition-colors hover:border-pearl disabled:opacity-25"
        >
          +
        </button>
      </div>
    </div>
  );
}

function PrimaryButton({
  step,
  canContinue,
  submitting,
  onContinue,
  className = "",
}: {
  step: 1 | 2;
  canContinue: boolean;
  submitting: boolean;
  onContinue: () => void;
  className?: string;
}) {
  const base = `rounded-full bg-champagne px-6 py-3.5 text-sm font-medium text-night transition-colors hover:bg-champagne-2 disabled:cursor-not-allowed disabled:bg-pearl/10 disabled:text-pearl/40 ${className}`;
  return step === 1 ? (
    <button type="button" disabled={!canContinue} onClick={onContinue} className={base}>
      Continue
    </button>
  ) : (
    <button type="submit" form="details-form" disabled={submitting} className={base}>
      {submitting ? "Booking…" : "Confirm booking"}
    </button>
  );
}

function Summary({
  exp,
  adults,
  kids,
  date,
  time,
  zone,
  total,
}: {
  exp: Experience;
  adults: number;
  kids: number;
  date: string | null;
  time: string | null;
  zone: Zone;
  total: number | null;
}) {
  const rows = [
    ["Experience", exp.name],
    ["Guests", guestLabel(adults, kids)],
    ["Date", date ? longDate(date) : "Not chosen"],
    ["Time", time ?? "Not chosen"],
    ["Seating", zone.name],
  ];
  return (
    <>
      <dl className="mt-5 divide-y divide-pearl/10 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-3">
            <dt className="text-mist">{k}</dt>
            <dd className="text-right">{v}</dd>
          </div>
        ))}
      </dl>
      {total !== null && (
        <div className="mt-2 rounded-xl bg-night/60 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-mist">Estimated total</span>
            <span className="text-xl font-semibold text-champagne tabular-nums">{thb(total)}</span>
          </div>
          <p className="mt-1 text-xs text-mist">Net price, paid at the restaurant. Drinks not included.</p>
          {zone.minimumSpend && <p className="mt-1 text-xs text-mist">Private room minimum spend {thb(zone.minimumSpend)}.</p>}
        </div>
      )}
    </>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`f-${id}`} className="block text-sm text-pearl/80">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`e-${id}`} className="mt-2 text-sm text-rose">
          {error}
        </p>
      ) : hint ? (
        <p id={`h-${id}`} className="mt-2 text-xs text-mist">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const inputCls = (error?: string) =>
  `w-full scroll-mt-24 rounded-xl border bg-night-2 px-4 py-3.5 text-base text-pearl placeholder:text-pearl/30 focus:outline-none focus:ring-1 ${
    error ? "border-rose focus:ring-rose" : "border-pearl/15 focus:border-champagne focus:ring-champagne"
  }`;

function Confirmed({ c, details }: { c: Confirmation; details: Details }) {
  const zone = zones.find((z) => z.id === c.zone)!;
  const exp = experiences.find((e) => e.id === c.experience)!;
  const total = bookingPrice(exp, zone, c.date, c.adults, c.children);
  const [linkStatus, setLinkStatus] = useState("");
  const saved = useSavedBookings().some((entry) => entry.code === c.code);
  const heading = useRef<HTMLHeadingElement>(null);
  const occasion = occasions.find((o) => o.id === details.occasion);
  const leaveOut = [...details.allergies.map((a) => allergens.find((x) => x.id === a)?.label), details.allergyNote]
    .filter(Boolean)
    .join(", ");

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  const rows: [string, string][] = [
    ["Booking code", c.code],
    ["Experience", exp.name],
    ["Date", longDate(c.date)],
    ["Time", c.time],
    ["Guests", guestLabel(c.adults, c.children)],
    ["Seating", zone.name],
  ];
  if (leaveOut) rows.push(["Allergies", leaveOut]);
  if (occasion) rows.push(["Occasion", occasion.label]);
  if (total !== null) rows.push(["Estimated total", `${thb(total)} net`]);
  if (zone.minimumSpend) rows.push(["Minimum spend", `${thb(zone.minimumSpend)} net`]);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-9 pb-20 sm:px-6 sm:pt-16">
      <header className="text-center">
        <div className="booking-success-mark relative mx-auto grid size-28 place-items-center sm:size-32" aria-hidden="true">
          <span className="booking-success-ring absolute inset-0 rounded-full border border-jade/35" />
          <span className="absolute inset-2 rounded-full border border-jade/30 bg-jade/10" />
          <svg viewBox="0 0 72 72" fill="none" className="relative size-[4.5rem] text-jade sm:size-20">
            <path className="booking-success-tick" d="M17 37l13 13 26-29" pathLength="1"
              stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="booking-success-copy">
          <h1 ref={heading} tabIndex={-1} className="mt-5 font-display text-4xl leading-tight focus:outline-none sm:text-5xl">
            Booking confirmed
          </h1>
          <p className="mt-3 text-lg wrap-anywhere text-pearl/90">See you on {longDate(c.date)}, {c.name.split(" ")[0]}.</p>
          <p className="mt-2 text-sm leading-relaxed text-mist">{restaurant.lift}</p>
        </div>
      </header>

      <dl className="booking-success-details mt-9 divide-y divide-pearl/10 rounded-2xl border border-pearl/15 bg-night-2 px-5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[minmax(5rem,0.75fr)_minmax(0,1fr)] gap-3 py-3.5 sm:gap-6">
            <dt className="text-mist">{k}</dt>
            <dd className={`text-right wrap-anywhere ${k === "Booking code" ? "text-xs font-medium tracking-wider text-champagne sm:text-sm" : ""}`}>{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href={c.managePath}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-champagne px-7 py-3.5 text-center text-sm font-medium text-night hover:bg-champagne-2"
        >
          Manage booking
        </Link>
        <button
          type="button"
          onClick={() => downloadBookingCalendar(c)}
          className="rounded-full border border-pearl/25 px-7 py-3.5 text-sm hover:border-pearl"
        >
          Add to calendar
        </button>
        <a
          href="/reserve"
          className="rounded-full border border-pearl/25 px-7 py-3.5 text-center text-sm hover:border-pearl"
        >
          Book another table
        </a>
      </div>
      <p className="mt-8 text-sm leading-relaxed text-mist">
        {c.emailStatus === "sent"
          ? "Your confirmation email includes your private booking link."
          : "Save the private link to come back and manage your booking."}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5">
        {saved ? (
          <Link href="/reserve/manage" className="inline-flex min-h-11 items-center text-sm text-champagne underline-offset-4 hover:underline">
            View saved bookings
          </Link>
        ) : (
          <button type="button" className="min-h-11 text-sm text-champagne underline-offset-4 hover:underline" onClick={() => {
            const stored = saveBooking(c.code, c.managePath, { date: c.date, time: c.time, experience: c.experience });
            setLinkStatus(stored ? "Saved in this browser." : "Could not save in this browser. Copy your link to keep it.");
          }}>
            Save in this browser
          </button>
        )}
        <button type="button" className="min-h-11 text-sm text-champagne underline-offset-4 hover:underline" onClick={async () => {
          try {
            await navigator.clipboard.writeText(new URL(c.managePath, window.location.origin).href);
            setLinkStatus("Private link copied.");
          } catch {
            setLinkStatus("Open Manage booking and copy the address from your browser.");
          }
        }}>
          Copy private booking link
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-mist">{linkStatus}</p>
    </div>
  );
}
