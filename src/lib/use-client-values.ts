"use client";

import { useSyncExternalStore } from "react";
import { bangkokToday } from "./dates";

const noop = () => () => {};

/**
 * Today's date in Bangkok, or null during server rendering. Reading the clock only on the
 * client keeps pages prerenderable under Cache Components.
 */
export function useToday() {
  return useSyncExternalStore(noop, () => bangkokToday(Date.now()), () => null);
}

/** window.location.search on the client, "" on the server. */
export function useSearch() {
  return useSyncExternalStore(noop, () => window.location.search, () => "");
}
