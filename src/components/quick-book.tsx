"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BookingCalendar } from "./booking-calendar";
import {
  bookingPrice,
  experiences,
  guestLabel,
  MAX_GUESTS,
  runsOn,
  sunsetTimes,
  thb,
  zones,
  type ExperienceId,
  type ZoneId,
} from "@/lib/data";
import {
  BOOKING_DAYS,
  datesFrom,
  dayNum,
  longDate,
  monthShort,
  weekday,
} from "@/lib/dates";
import { useAvailability } from "@/lib/use-availability";
import { useBookingCalendar } from "@/lib/use-booking-calendar";
import { useToday } from "@/lib/use-client-values";

const fieldLabel = "block text-xs font-medium leading-tight text-pearl/85 sm:text-sm";
const fieldControl =
  "min-h-11 w-full min-w-0 rounded-lg border border-pearl/25 bg-night/75 font-medium text-pearl shadow-inner transition-colors hover:border-champagne/50 sm:min-h-12";
const stepperButton =
  "grid size-11 shrink-0 place-items-center rounded-md text-lg text-champagne hover:bg-pearl/5 disabled:text-mist/45";
const primary =
  "inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-lg bg-champagne sm:min-h-12 px-5 text-sm font-medium text-night transition-colors hover:bg-champagne-2 disabled:border disabled:border-pearl/10 disabled:bg-pearl/5 disabled:text-mist";
const timeGrid = "grid grid-cols-4 gap-2 sm:grid-cols-7";
const dialogStyle =
  "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-pearl/20 bg-night-2 p-4 text-pearl shadow-2xl backdrop:bg-black/70 sm:p-5";
const closeDialog =
  "grid size-11 shrink-0 place-items-center rounded-full border border-pearl/20 text-xl hover:border-champagne";

export function QuickBook() {
  const router = useRouter();
  const today = useToday();
  const [experience, setExperience] = useState<ExperienceId>("buffet");
  const [picked, setDate] = useState<string | null>(null);
  const [adultPick, setAdults] = useState(2);
  const [childPick, setChildren] = useState(0);
  const [zonePick, setZone] = useState<ZoneId | null>(null);
  const [timePick, setTime] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guestDraft, setGuestDraft] = useState({ adults: 2, children: 0 });
  const [demoPending, setDemoPending] = useState(false);
  const [demoError, setDemoError] = useState("");
  const calendarDialog = useRef<HTMLDialogElement>(null);
  const guestDialog = useRef<HTMLDialogElement>(null);

  const exp = experiences.find((item) => item.id === experience)!;
  const seating = zones.filter((option) => option.serves.includes(experience));
  const minGuests = Math.min(...seating.map((option) => option.party[0]));
  const maxGuests = Math.min(
    MAX_GUESTS,
    Math.max(...seating.map((option) => option.party[1])),
  );
  const adults = Math.min(maxGuests, Math.max(minGuests, adultPick));
  const children =
    experience === "bar" ? 0 : Math.min(childPick, maxGuests - adults);
  const party = adults + children;
  const eligible = seating.filter(
    (option) => party >= option.party[0] && party <= option.party[1],
  );
  const seat = eligible.find((option) => option.id === zonePick) ?? eligible[0];
  const dates = today ? datesFrom(today, BOOKING_DAYS) : [];
  const date =
    picked && dates.includes(picked) && runsOn(exp, picked)
      ? picked
      : (dates.find((day) => runsOn(exp, day)) ?? null);
  const { slots, previewSlots, alternatives, error, refresh } = useAvailability(
    date,
    seat.id,
    experience,
    party,
  );
  const noTimes = Boolean(
    slots && !error && slots.every((slot) => slot.tablesLeft === 0),
  );
  const calendar = useBookingCalendar(
    today ?? "",
    experience,
    party,
    calendarOpen || noTimes,
    seat.id,
  );
  const nextDate =
    noTimes && date
      ? dates.find(
          (day) =>
            day > date &&
            (calendar.days?.[day] === "open" || calendar.days?.[day] === "few"),
        )
      : undefined;
  const otherSeats = noTimes
    ? eligible.flatMap((option) => {
        const slot = alternatives.find((item) => item.zone === option.id);
        return slot ? [{ ...slot, name: option.short }] : [];
      })
    : [];
  const open = previewSlots?.filter((slot) => slot.tablesLeft > 0) ?? [];
  const selectedTime =
    !error &&
    slots?.some((slot) => slot.time === timePick && slot.tablesLeft > 0)
      ? timePick
      : null;
  const lostTime = Boolean(timePick && slots && !error && !selectedTime);
  const total = bookingPrice(exp, seat, date, adults, children);
  const detailsHref =
    selectedTime && date
      ? {
          pathname: "/reserve",
          query: {
            experience,
            zone: seat.id,
            adults,
            children,
            date,
            time: selectedTime,
            step: "details",
          },
        }
      : null;

  function openCalendar() {
    calendarDialog.current?.showModal();
    setCalendarOpen(true);
  }

  function openGuests() {
    setGuestDraft({ adults, children });
    guestDialog.current?.showModal();
  }

  function applyGuests() {
    if (guestDraft.adults !== adults || guestDraft.children !== children) {
      setAdults(guestDraft.adults);
      if (experience !== "bar") setChildren(guestDraft.children);
      setTime(null);
    }
    guestDialog.current?.close();
  }

  function changeDate(next: string) {
    if (next === date) return;
    setDate(next);
    setTime(null);
  }

  async function startDemo() {
    if (demoPending) return;
    setDemoPending(true);
    setDemoError("");
    try {
      const response = await fetch("/api/availability/demo", { cache: "no-store" });
      if (response.status === 404) {
        setDemoError("No demo table is available. You can still choose a table below.");
        return;
      }
      if (!response.ok) throw new Error("Could not load demo availability.");
      const { experience, zone, adults, date, time } = await response.json();
      const query = new URLSearchParams({
        experience, zone, adults: String(adults), date, time, step: "details", demo: "1",
      });
      router.push(`/reserve?${query}`);
    } catch {
      setDemoError("Couldn’t load the demo table. Try again or choose a table below.");
    } finally {
      setDemoPending(false);
    }
  }

  return (
    <section
      id="find-a-table"
      aria-labelledby="quick-book-title"
      className="relative scroll-mt-20 overflow-hidden rounded-2xl border border-champagne/30 bg-linear-to-b from-night-3/95 via-night-2 to-night-2 px-4 pt-3.5 pb-4 font-sans shadow-[0_32px_90px_-18px_rgba(0,0,0,0.95),0_0_48px_-16px_rgba(205,177,133,0.18)] ring-1 ring-pearl/10 ring-inset backdrop-blur-md sm:scroll-mt-24 sm:px-7 sm:pt-5 sm:pb-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-champagne/70 to-transparent"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2
          id="quick-book-title"
          className="text-xl leading-tight font-semibold tracking-tight sm:text-[1.75rem]"
        >
          Find a table
        </h2>
        <div className="flex flex-wrap items-center gap-x-4">
          <button type="button" onClick={() => void startDemo()} disabled={demoPending}
            className="min-h-11 text-xs font-medium text-mist underline-offset-4 hover:text-pearl hover:underline disabled:opacity-60 sm:text-sm">
            {demoPending ? "Finding a table…" : "Try a demo booking"}
          </button>
          <Link href="/reserve/manage"
            className="inline-flex min-h-11 items-center text-xs font-medium text-mist underline-offset-4 hover:text-pearl hover:underline sm:text-sm">
            Manage a booking
          </Link>
        </div>
      </div>
      {demoError && <p className="mt-1 text-sm text-amber" role="status">{demoError}</p>}

      <div className="mt-2 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-end gap-x-3 gap-y-3 sm:mt-3 sm:gap-y-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,0.82fr)_minmax(0,0.7fr)_minmax(0,1.05fr)] lg:gap-4">
        <fieldset className="col-span-2 min-w-0 lg:col-span-1">
          <legend className={fieldLabel}>Experience</legend>
          <div className="mt-1.5 flex min-h-11 gap-0.5 rounded-lg sm:mt-2 sm:min-h-12 border border-pearl/25 bg-night/75 p-0.5 shadow-inner">
            {experiences.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === experience}
                onClick={() => {
                  if (item.id === experience) return;
                  setExperience(item.id);
                  setTime(null);
                }}
                className={`min-h-10 min-w-0 flex-auto rounded-md px-2 py-1.5 text-sm leading-tight font-medium text-balance transition-colors sm:px-2 lg:text-base ${
                  item.id === experience
                    ? "bg-champagne/18 text-champagne ring-1 ring-champagne/45 ring-inset"
                    : "text-pearl/80 hover:bg-pearl/5 hover:text-pearl"
                }`}
              >
                {item.short}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="min-w-0">
          <p className={fieldLabel}>Date</p>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls="quick-book-calendar"
            aria-label={date ? `Choose date, ${longDate(date)}` : "Choose date"}
            onClick={openCalendar}
            className={`mt-1.5 flex items-center justify-between gap-1.5 px-2.5 sm:mt-2 text-left text-base sm:px-3 ${fieldControl}`}
          >
            <span>
              {date
                ? `${date === today ? "Today" : weekday(date)}, ${dayNum(date)} ${monthShort(date)}`
                : "Choose date"}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 shrink-0 text-mist"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <rect x="4" y="6" width="16" height="14" rx="3" />
              <path d="M8 4v4m8-4v4M4 11h16" />
            </svg>
          </button>
        </div>

        <div className="min-w-0">
          <p className={fieldLabel}>Guests</p>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls="quick-book-guests"
            aria-label={`Guests, ${guestLabel(adults, children)}`}
            onClick={openGuests}
            className={`mt-1.5 flex items-center justify-between gap-1.5 px-2.5 sm:mt-2 text-left text-base sm:px-3 ${fieldControl}`}
          >
            <span className="tabular-nums">
              {party} {party === 1 ? "guest" : "guests"}
            </span>
            <Chevron />
          </button>
        </div>

        <div className="col-span-2 min-w-0 lg:col-span-1">
          <label htmlFor="quick-book-seat" className={fieldLabel}>
            Seating
          </label>
          <div className="relative mt-1.5 sm:mt-2">
            <select
              id="quick-book-seat"
              aria-describedby={
                seat.note || seat.minimumSpend ? "quick-seat-note" : undefined
              }
              value={seat.id}
              onChange={(event) => {
                setZone(event.target.value as ZoneId);
                setTime(null);
              }}
              className={`appearance-none pr-10 pl-3 text-base [color-scheme:dark] ${fieldControl}`}
            >
              {seating.map((option) => (
                <option
                  key={option.id}
                  value={option.id}
                  disabled={!eligible.includes(option)}
                >
                  {option.name}
                  {!eligible.includes(option)
                    ? ` (${option.party[0]}–${option.party[1]} guests)`
                    : ""}
                </option>
              ))}
            </select>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center"
            >
              <Chevron />
            </span>
          </div>
        </div>
      </div>
      {(seat.minimumSpend || seat.note) && (
        <p
          id="quick-seat-note"
          className="mt-2 text-xs leading-relaxed text-mist"
        >
          {seat.minimumSpend
            ? `Minimum spend ${thb(seat.minimumSpend)}. Deposit arranged by phone.`
            : seat.note}
        </p>
      )}

      <div className="mt-4 border-t border-pearl/10 pt-3 sm:mt-5 sm:pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 id="quick-book-times" className="text-base font-semibold">
            Available times
          </h3>
          <p className="text-xs text-mist">Bangkok time</p>
        </div>
        <div className="mt-2.5 sm:mt-3" aria-busy={!slots && !error}>
          {error ? (
            <div className="text-sm text-amber">
              <p role="status">Couldn&apos;t check available times.</p>
              <button
                type="button"
                className="min-h-11 text-champagne underline underline-offset-4"
                onClick={refresh}
              >
                Try again
              </button>
            </div>
          ) : !previewSlots || (!slots && open.length === 0) ? (
            <>
              <p className="sr-only" role="status">
                Checking available times
              </p>
              <div className={timeGrid} aria-hidden="true">
                {exp.times.map((time) => (
                  <span
                    key={time}
                    className="h-11 rounded-lg border border-pearl/10 sm:h-12 bg-pearl/[0.03]"
                  />
                ))}
              </div>
            </>
          ) : open.length === 0 ? (
            <div className="text-sm text-mist">
              <p role="status">No tables on this date · {seat.name}</p>
              {(nextDate || otherSeats.length > 0) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {nextDate && (
                    <button
                      type="button"
                      onClick={() => changeDate(nextDate)}
                      className="min-h-11 rounded-lg border border-champagne/35 px-3 text-left text-champagne hover:border-champagne"
                    >
                      Next available · {longDate(nextDate)}
                    </button>
                  )}
                  {otherSeats.map((option) => (
                    <button
                      key={option.zone}
                      type="button"
                      onClick={() => {
                        setZone(option.zone);
                        setTime(option.time);
                      }}
                      className="min-h-11 rounded-lg border border-pearl/20 px-3 text-left text-pearl hover:border-champagne"
                    >
                      {option.name} · {option.time}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                aria-haspopup="dialog"
                aria-controls="quick-book-calendar"
                onClick={openCalendar}
                className="min-h-11 text-champagne underline underline-offset-4"
              >
                Choose another date
              </button>
            </div>
          ) : (
            <div
              className={timeGrid}
              role="group"
              aria-labelledby="quick-book-times"
            >
              {open.map((slot) => {
                const selected = selectedTime === slot.time;
                const note =
                  slot.tablesLeft === 1
                    ? "Last table"
                    : slot.status === "few"
                      ? "Few left"
                      : sunsetTimes.includes(slot.time)
                        ? "Sunset"
                        : null;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={!slots}
                    aria-pressed={selected}
                    onClick={() => setTime(slot.time)}
                    className={`grid min-h-11 min-w-0 content-center justify-items-center rounded-lg border px-1 py-1 sm:min-h-12 sm:py-1.5 text-base tabular-nums transition-colors ${
                      selected
                        ? "border-champagne bg-champagne/15 text-champagne"
                        : "border-pearl/20 bg-night/50 text-pearl enabled:hover:border-champagne/70 disabled:opacity-55"
                    }`}
                  >
                    <span className="font-semibold">
                      {slot.time}
                      {selected && (
                        <span aria-hidden="true" className="ml-1 text-xs">
                          ✓
                        </span>
                      )}
                    </span>
                    {note && (
                      <span className={`text-xs leading-tight ${selected ? "text-champagne" : "text-mist"}`}>
                        {note}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {lostTime && (
        <p className="mt-3 text-sm text-amber" role="status">
          That time is no longer available. Choose another time.
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2.5 border-t border-pearl/10 pt-3 sm:mt-5 sm:gap-3 sm:pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {total === null ? (
            <p className="text-sm font-medium">{exp.price.label}</p>
          ) : (
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-mist">
              Estimated total{" "}
              <strong className="text-xl leading-tight font-semibold text-pearl tabular-nums">
                {thb(total)}
              </strong>
            </p>
          )}
          {date && (
            <p className="mt-1 text-sm text-mist" role="status">
              {weekday(date)}, {dayNum(date)} {monthShort(date)}
              {selectedTime && ` · ${selectedTime}`} ·{" "}
              {guestLabel(adults, children)}
            </p>
          )}
        </div>
        {detailsHref ? (
          <Link href={detailsHref} className={`${primary} sm:w-auto`}>
            Continue to details
          </Link>
        ) : (
          <button type="button" disabled className={`${primary} sm:w-auto`}>
            Select a time to continue
          </button>
        )}
      </div>

      <dialog
        id="quick-book-calendar"
        ref={calendarDialog}
        aria-labelledby="quick-calendar-title"
        onClose={() => setCalendarOpen(false)}
        onClick={closeOnBackdrop}
        className={dialogStyle}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3
              id="quick-calendar-title"
              className="text-xl font-semibold tracking-tight"
            >
              Choose a date
            </h3>
            <p className="mt-1 text-xs text-mist">
              {seat.name} · {BOOKING_DAYS}-day booking window
            </p>
          </div>
          <button
            type="button"
            aria-label="Close calendar"
            onClick={() => calendarDialog.current?.close()}
            className={closeDialog}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {calendarOpen && (
          <BookingCalendar
            dates={dates}
            today={today ?? ""}
            selected={date}
            experience={exp}
            days={calendar.days}
            fits
            error={calendar.error}
            onRetry={calendar.refresh}
            labelledBy="quick-calendar-title"
            onSelect={(next) => {
              changeDate(next);
              calendarDialog.current?.close();
            }}
          />
        )}
      </dialog>
      <dialog
        id="quick-book-guests"
        ref={guestDialog}
        aria-labelledby="quick-guest-title"
        onClick={closeOnBackdrop}
        className={dialogStyle}
      >
        <div className="flex items-center justify-between gap-3">
          <h3
            id="quick-guest-title"
            className="text-xl font-semibold tracking-tight"
          >
            Guests
          </h3>
          <button
            type="button"
            aria-label="Close guest selection"
            onClick={() => guestDialog.current?.close()}
            className={closeDialog}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="mt-3 divide-y divide-pearl/10">
          <GuestCount
            id="quick-adults"
            label="Adults"
            note={
              experience === "bar" ? "Ages 18 and over" : "Ages 12 and over"
            }
            unit="adult"
            count={guestDraft.adults}
            min={minGuests}
            max={maxGuests - guestDraft.children}
            onChange={(count) =>
              setGuestDraft((draft) => ({ ...draft, adults: count }))
            }
          />
          {experience !== "bar" && (
            <GuestCount
              id="quick-children"
              label="Children"
              note="Ages 4–11"
              unit="child"
              count={guestDraft.children}
              min={0}
              max={maxGuests - guestDraft.adults}
              onChange={(count) =>
                setGuestDraft((draft) => ({ ...draft, children: count }))
              }
            />
          )}
        </div>
        <button
          type="button"
          className={`mt-3 ${primary}`}
          onClick={applyGuests}
        >
          Apply guests
        </button>
      </dialog>
    </section>
  );
}

/** Close a modal dialog when the tap lands on its backdrop, outside the panel. */
function closeOnBackdrop(event: React.MouseEvent<HTMLDialogElement>) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  const inside =
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom;
  if (!inside) dialog.close();
}

function Chevron() {
  return (
    <span
      aria-hidden="true"
      className="mr-1 mb-0.5 size-2 shrink-0 rotate-45 border-r border-b border-mist"
    />
  );
}

function GuestCount({
  id,
  label,
  note,
  unit,
  count,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  note: string;
  unit: "adult" | "child";
  count: number;
  min: number;
  max: number;
  onChange: (count: number) => void;
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className={fieldLabel} id={id}>
          {label}
        </p>
        <p className="mt-0.5 text-xs text-mist">{note}</p>
      </div>
      <div
        className="flex shrink-0 items-center justify-between rounded-lg border border-pearl/20 bg-night/50"
        role="group"
        aria-labelledby={id}
      >
        <button
          type="button"
          aria-label={`Remove one ${unit}`}
          className={stepperButton}
          disabled={count <= min}
          onClick={() => onChange(count - 1)}
        >
          −
        </button>
        <output className="min-w-5 text-center tabular-nums" aria-live="polite">
          {count}
        </output>
        <button
          type="button"
          aria-label={`Add one ${unit}`}
          className={stepperButton}
          disabled={count >= max}
          onClick={() => onChange(count + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}
