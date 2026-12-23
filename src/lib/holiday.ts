import { useSyncExternalStore } from "react";

/**
 * The Christmas touch shows through December 2026 and switches off at midnight
 * on 1 January 2027, Finnish time. For another year, move these dates.
 */
const SEASON_START = Date.parse("2026-12-01T00:00:00+02:00");
const SEASON_END = Date.parse("2027-01-01T00:00:00+02:00");

const subscribe = () => () => {};

/** Decided in the browser (pages are cached); always false while rendering on the server. */
function useNowCheck(check: (now: number) => boolean) {
  return useSyncExternalStore(subscribe, () => check(Date.now()), () => false);
}

export const useHolidaySeason = () => useNowCheck((now) => now >= SEASON_START && now < SEASON_END);
