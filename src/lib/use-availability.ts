"use client";

import { useEffect, useState } from "react";
import type { ExperienceId, ZoneId } from "./data";
import type { Slot } from "./availability";

type State = {
  key: string | null;
  slots: Slot[] | null;
  alternatives: { time: string; zone: ZoneId }[];
  closed: boolean;
  error: string | null;
};

const POLL_MS = 15_000;

/** Polls live table counts for one date/zone/experience/party, pausing while the tab is hidden. */
export function useAvailability(date: string | null, zone: ZoneId, experience: ExperienceId, party: number) {
  const [state, setState] = useState<State>({
    key: null,
    slots: null,
    alternatives: [],
    closed: false,
    error: null,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    let loading = false;
    const key = `${date}|${zone}|${experience}|${party}`;
    const controller = new AbortController();

    async function load() {
      if (loading) return;
      loading = true;
      try {
        const res = await fetch(`/api/availability?date=${date}&zone=${zone}&experience=${experience}&party=${party}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Could not load times.");
        if (cancelled) return;

        setState({
          key, slots: data.slots, alternatives: data.alternatives,
          closed: data.closed, error: null,
        });
      } catch (e) {
        if (cancelled || (e as Error).name === "AbortError") return;
        setState((s) => ({
          key,
          slots: s.key === key ? s.slots : null,
          alternatives: s.key === key ? s.alternatives : [],
          closed: s.key === key && s.closed,
          error: "Live times are not updating. Check your connection or try again.",
        }));
      } finally {
        loading = false;
      }
    }

    load();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);

    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(id);
    };
  }, [date, zone, experience, party, tick]);

  const scope = `${date}|${zone}|${experience}|`;
  const current = state.key === `${scope}${party}`;
  return {
    slots: current ? state.slots : null,
    // Keep times visible through a guest count change, while only current slots can be selected.
    previewSlots: state.key?.startsWith(scope) ? state.slots : null,
    alternatives: current ? state.alternatives : [],
    closed: current && state.closed,
    error: current ? state.error : null,
    refresh: () => setTick((t) => t + 1),
  };
}
