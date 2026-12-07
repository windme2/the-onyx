"use client";

import { useEffect, useState } from "react";
import type { DayStatus } from "./availability";
import type { ExperienceId, ZoneId } from "./data";

type Calendar = Record<string, DayStatus>;

export function useBookingCalendar(today: string, experience: ExperienceId, party: number, enabled: boolean, zone?: ZoneId) {
  const [state, setState] = useState<{ key: string; days: Calendar | null; error: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = `${today}|${experience}|${party}|${zone ?? ""}|${attempt}`;

  useEffect(() => {
    if (!today || !enabled) return;
    const controller = new AbortController();
    let loading = false;

    async function load() {
      if (loading) return;
      loading = true;
      try {
        const response = await fetch(`/api/availability/calendar?experience=${experience}&party=${party}${zone ? `&zone=${zone}` : ""}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Could not load dates");
        const { days } = await response.json() as { days: Calendar };
        if (!controller.signal.aborted) setState({ key, days, error: false });
      } catch {
        if (!controller.signal.aborted) setState({ key, days: null, error: true });
      } finally {
        loading = false;
      }
    }

    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 15_000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [today, experience, party, key, enabled, zone]);

  return {
    days: enabled && state?.key === key ? state.days : null,
    error: enabled && state?.key === key && state.error,
    refresh: () => setAttempt((n) => n + 1),
  };
}
