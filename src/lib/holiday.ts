import { useSyncExternalStore } from "react";

/**
 * The Christmas touch shows through December 2026 and switches off at midnight on
 * 1 January 2027, Finnish time. The New Year greeting takes over from that moment until
 * the end of 5 January. For another year, move these dates.
 */
const SEASON_START = Date.parse("2026-12-01T00:00:00+02:00");
const NEW_YEAR = Date.parse("2027-01-01T00:00:00+02:00");
const NEW_YEAR_END = Date.parse("2027-01-06T00:00:00+02:00");
const SEASON_END = NEW_YEAR;

const BOUNDARIES = [SEASON_START, NEW_YEAR, NEW_YEAR_END];
const MAX_TIMEOUT = 2 ** 31 - 1; // about 24 days; browsers fire longer timeouts at once

/** Re-checks at each boundary, so a page left open switches over at midnight by itself. */
function subscribe(onChange: () => void) {
  const timers = BOUNDARIES.map((at) => at - Date.now())
    .filter((wait) => wait > 0 && wait < MAX_TIMEOUT)
    .map((wait) => window.setTimeout(onChange, wait + 50));
  return () => timers.forEach((t) => window.clearTimeout(t));
}

/** Decided in the browser (pages are cached); always false while rendering on the server. */
function useNowCheck(check: (now: number) => boolean) {
  return useSyncExternalStore(subscribe, () => check(Date.now()), () => false);
}

export const useHolidaySeason = () => useNowCheck((now) => now >= SEASON_START && now < SEASON_END);
export const useNewYear = () => useNowCheck((now) => now >= NEW_YEAR && now < NEW_YEAR_END);
