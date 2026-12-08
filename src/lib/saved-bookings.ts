"use client";

import { useMemo, useSyncExternalStore } from "react";

/** Date, time and experience are shown in the saved list; entries saved before they existed lack them. */
export type SavedBookingSummary = { date: string; time: string; experience: string; cancelled?: boolean };
type SavedBooking = { code: string; managePath: string } & Partial<SavedBookingSummary>;

const storageKey = "onyx-saved-bookings";
const changeEvent = "onyx:saved-bookings";
const empty = "[]";

function snapshot() {
  try {
    return window.localStorage.getItem(storageKey) ?? empty;
  } catch {
    return empty;
  }
}

function readBookings(raw: string): SavedBooking[] {
  try {
    const entries: unknown = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    return entries.filter((entry): entry is SavedBooking =>
      typeof entry?.code === "string" && /^(TO|ON)-[A-F0-9]{12}$/.test(entry.code)
      && typeof entry?.managePath === "string" && /^\/reserve\/manage#[\w-]{43}$/.test(entry.managePath),
    );
  } catch {
    return [];
  }
}

function subscribe(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) listener();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, listener);
  };
}

function writeBookings(entries: SavedBooking[]) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(entries));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changeEvent));
  return true;
}

export function useSavedBookings() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => empty);
  return useMemo(() => readBookings(raw), [raw]);
}

export function saveBooking(code: string, managePath: string, summary: SavedBookingSummary) {
  const entries = readBookings(snapshot());
  return writeBookings([{ code, managePath, ...summary }, ...entries.filter((entry) => entry.code !== code)]);
}

/** Keep a saved entry in step after the booking is changed or cancelled; no-op if it isn't saved. */
export function refreshSavedBooking(code: string, summary: SavedBookingSummary) {
  const entries = readBookings(snapshot());
  const entry = entries.find((item) => item.code === code);
  if (!entry) return;
  const next = { ...entry, ...summary };
  if (JSON.stringify(next) === JSON.stringify(entry)) return;
  writeBookings(entries.map((item) => (item.code === code ? next : item)));
}

export function removeSavedBooking(code: string) {
  return writeBookings(readBookings(snapshot()).filter((entry) => entry.code !== code));
}
