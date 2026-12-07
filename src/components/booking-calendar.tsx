"use client";

import { useState, type KeyboardEvent } from "react";
import type { DayStatus } from "@/lib/availability";
import { dayNum, longDate, monthYear, weekday } from "@/lib/dates";
import { runsOn, type Experience } from "@/lib/data";

const statusStyle = {
  open: { label: "Available", dot: "bg-jade" },
  few: { label: "Few left", dot: "bg-amber" },
  full: { label: "Full", dot: "bg-rose" },
  closed: { label: "Closed", dot: "bg-mist/60" },
};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const navButton =
  "grid size-9 place-items-center rounded-lg text-pearl/80 transition-colors hover:bg-pearl/10 hover:text-pearl disabled:opacity-25 disabled:hover:bg-transparent";

export function BookingCalendar({
  dates, today, selected, experience, days, fits, error, onSelect, onRetry, labelledBy = "h-date",
}: {
  dates: string[];
  today: string;
  selected: string | null;
  experience: Experience;
  days: Record<string, DayStatus> | null;
  fits: boolean;
  error: boolean;
  onSelect: (date: string) => void;
  onRetry: () => void;
  labelledBy?: string;
}) {
  const [browse, setBrowse] = useState<{ selected: string | null; month: number } | null>(null);
  const months = [...new Set(dates.map((date) => date.slice(0, 7)))];
  const selectedMonth = Math.max(0, months.indexOf(selected?.slice(0, 7) ?? ""));
  const month = browse?.selected === selected ? Math.min(browse.month, Math.max(0, months.length - 1)) : selectedMonth;
  const first = months[month] ? `${months[month]}-01` : null;
  const firstWeekday = first ? (new Date(first).getUTCDay() + 6) % 7 : 0;
  const monthLength = first ? new Date(Date.UTC(Number(first.slice(0, 4)), Number(first.slice(5, 7)), 0)).getUTCDate() : 0;
  const enabled = new Set(dates);
  const cellCount = Math.ceil((firstWeekday + monthLength) / 7) * 7;
  const cells = Array.from({ length: cellCount }, (_, cell) => {
    const day = cell - firstWeekday + 1;
    const date = first && day >= 1 && day <= monthLength ? `${months[month]}-${String(day).padStart(2, "0")}` : null;
    if (!date) return null;
    const inRange = enabled.has(date);
    const status = inRange ? !runsOn(experience, date) ? "closed" : fits ? days?.[date] : undefined : undefined;
    return { date, day, inRange, status };
  });
  const selectable = cells.filter((cell) => cell?.inRange && cell.status !== "closed");
  const tabDate = selectable.some((cell) => cell?.date === selected) ? selected : selectable[0]?.date;
  const selectedStatus = selected && fits ? days?.[selected] : undefined;

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, cell: number) {
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const step = steps[event.key as keyof typeof steps];
    if (!step) return;
    event.preventDefault();
    for (let next = cell + step; next >= 0 && next < cells.length; next += step) {
      const target = event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`button[data-day-cell="${next}"]:enabled`);
      if (target) {
        target.focus();
        return;
      }
    }
  }

  return (
    <div className="mt-4 rounded-2xl border border-pearl/15 bg-linear-to-b from-night-3/70 to-night-2 p-3.5 shadow-xl ring-1 ring-pearl/5 ring-inset sm:p-5">
      {/* Modern editorial header with grouped month stepper */}
      <div className="flex items-center justify-between gap-3 border-b border-pearl/10 pb-3.5">
        <div>
          <p className="font-display text-xl leading-tight tracking-tight text-pearl sm:text-2xl" aria-live="polite">
            {first ? monthYear(first) : "Booking dates"}
          </p>
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-xl border border-pearl/15 bg-night/60 p-0.5">
          <button
            type="button"
            aria-label="Previous month"
            disabled={month === 0}
            className={navButton}
            onClick={() => setBrowse({ selected, month: month - 1 })}
          >
            <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
              <path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next month"
            disabled={month + 1 >= months.length}
            className={navButton}
            onClick={() => setBrowse({ selected, month: month + 1 })}
          >
            <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Weekday header */}
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-medium tracking-wider text-mist/80 uppercase" aria-hidden>
        {weekdays.map((day) => <span key={day} className="py-1">{day}</span>)}
      </div>

      {/* Day grid with balanced centered cells (never stretches into wide bars) */}
      <div
        aria-busy={fits && !days && !error}
        role="radiogroup"
        aria-labelledby={labelledBy}
        key={months[month] ?? "loading"}
        className="booking-month mt-1 grid grid-cols-7 gap-y-1 sm:gap-y-1.5"
      >
        {cells.map((cell, index) => {
          if (!cell) return <span key={index} className="h-11" aria-hidden />;
          const { date, day, inRange, status } = cell;
          const on = date === selected;
          const isToday = date === today;
          const label = status ? statusStyle[status].label : fits && !error ? "Checking" : null;

          if (!inRange) {
            return (
              <span key={date} className="grid h-11 place-items-center text-xs text-mist/30 tabular-nums" aria-hidden>
                {day}
              </span>
            );
          }

          return (
            <div key={date} className="flex justify-center">
              <button
                type="button"
                role="radio"
                aria-checked={on}
                aria-current={isToday ? "date" : undefined}
                aria-label={`${longDate(date)}${label ? `, ${label}` : ""}${status === "full" ? ", show other dates" : ""}`}
                disabled={status === "closed"}
                tabIndex={date === tabDate ? 0 : -1}
                data-day-cell={index}
                onKeyDown={(event) => moveFocus(event, index)}
                onClick={() => onSelect(date)}
                className={`relative grid size-11 place-content-center justify-items-center gap-1 rounded-xl border text-sm leading-none tabular-nums transition-all duration-150 ${
                  on
                    ? "border-champagne bg-champagne font-semibold text-night shadow-[0_6px_20px_-4px_rgba(205,177,133,0.55)]"
                    : isToday
                      ? "border-champagne/40 bg-champagne/8 text-pearl hover:border-champagne/70 hover:bg-champagne/15"
                      : "border-transparent text-pearl/90 hover:border-pearl/20 hover:bg-pearl/8 disabled:text-mist/40 disabled:hover:border-transparent disabled:hover:bg-transparent"
                }`}
              >
                <span>{day}</span>
                <span
                  aria-hidden
                  className={`size-1.5 rounded-full transition-colors ${
                    status ? statusStyle[status].dot : "bg-transparent"
                  } ${on && status ? "ring-1 ring-night/40" : ""}`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer status & compact legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-pearl/10 pt-3.5 text-xs">
        <div className="min-w-0">
          {error ? (
            <p className="text-amber" role="status">
              Couldn&apos;t check dates.{" "}
              <button type="button" className="underline underline-offset-4" onClick={onRetry}>
                Try again
              </button>
            </p>
          ) : !fits ? (
            <p className="text-mist">Adjust guest count to check dates.</p>
          ) : !days ? (
            <p className="text-mist" role="status">Checking dates…</p>
          ) : selected ? (
            <p className="font-medium text-pearl/90" role="status">
              {weekday(selected)}, {dayNum(selected)} {monthYear(selected)}
              {selectedStatus && (
                <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-pearl/8 px-2 py-0.5 text-[11px] font-normal text-pearl/80">
                  <span aria-hidden className={`size-1.5 rounded-full ${statusStyle[selectedStatus].dot}`} />
                  {statusStyle[selectedStatus].label}
                </span>
              )}
            </p>
          ) : null}
        </div>

        {fits && days && (
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-mist">
            {Object.values(statusStyle).map(({ label, dot }) => (
              <li key={label} className="flex items-center gap-1.5">
                <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
                {label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
