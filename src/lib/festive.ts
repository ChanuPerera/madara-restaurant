/**
 * Festive season (Christmas → New Year) helpers.
 *
 * The site is a static export, so the season is decided in the browser:
 * - Automatically ON from 1 Dec 00:00 to 7 Jan 00:00 (Sri Lanka time, UTC+05:30).
 * - NEXT_PUBLIC_FESTIVE=on|off overrides the date window at build time.
 *
 * QA helpers (query string, no effect unless present):
 * - ?festive=on|off                      force the season on/off for this page view
 * - ?festive_now=2026-12-31T23:59:50+05:30  pretend the clock is at that instant
 * - ?fireworks=1                         play the New Year fireworks burst on load
 * - ?santa=1                            send Santa's sleigh across right away
 */

export type FestivePhase =
  | "pre-christmas" // counting down to Christmas Eve
  | "christmas" // 24–25 Dec
  | "pre-newyear" // counting down to New Year
  | "newyear"; // 1–6 Jan

export interface FestiveState {
  active: boolean;
  phase: FestivePhase;
  /** Countdown target (ms epoch), or null when there is nothing to count down to. */
  target: number | null;
  /** New Year midnight (ms epoch) for this season. */
  newYear: number;
  /** The year being welcomed, e.g. 2027. */
  newYearLabel: number;
}

const SL_OFFSET_MIN = 330; // UTC+05:30

const slMidnight = (y: number, month: number, day: number) =>
  Date.UTC(y, month - 1, day) - SL_OFFSET_MIN * 60_000;

interface QueryOverrides {
  festive: string | null;
  clockOffset: number;
  fireworks: boolean;
}

let cachedQuery: QueryOverrides | null = null;

function readQuery(): QueryOverrides {
  if (cachedQuery) return cachedQuery;
  const result: QueryOverrides = { festive: null, clockOffset: 0, fireworks: false };
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    result.festive = params.get("festive");
    result.fireworks = params.get("fireworks") === "1";
    const fakeNow = params.get("festive_now");
    if (fakeNow) {
      const parsed = Date.parse(fakeNow);
      if (!Number.isNaN(parsed)) result.clockOffset = parsed - Date.now();
    }
  }
  cachedQuery = result;
  return result;
}

/** Current time, honouring the ?festive_now QA override. */
export function festiveNow(): number {
  return Date.now() + readQuery().clockOffset;
}

export function fireworksRequested(): boolean {
  return readQuery().fireworks;
}

export function getFestiveState(now: number = festiveNow()): FestiveState {
  const sl = new Date(now + SL_OFFSET_MIN * 60_000);
  const month = sl.getUTCMonth(); // 0 = Jan, 11 = Dec
  const year = sl.getUTCFullYear();
  // January belongs to the previous December's season; Feb–Dec look at this year's December.
  const seasonYear = month === 0 ? year - 1 : year;

  const start = slMidnight(seasonYear, 12, 1);
  const eve = slMidnight(seasonYear, 12, 24);
  const boxingDay = slMidnight(seasonYear, 12, 26);
  const newYear = slMidnight(seasonYear + 1, 1, 1);
  const end = slMidnight(seasonYear + 1, 1, 7);

  let phase: FestivePhase;
  if (now < eve) phase = "pre-christmas";
  else if (now < boxingDay) phase = "christmas";
  else if (now < newYear) phase = "pre-newyear";
  else phase = "newyear";

  const override = (readQuery().festive ?? process.env.NEXT_PUBLIC_FESTIVE ?? "").toLowerCase();
  const inWindow = now >= start && now < end;
  const active = override === "off" ? false : override === "on" ? true : inWindow;

  return {
    active,
    phase,
    target: phase === "pre-christmas" ? eve : phase === "pre-newyear" ? newYear : null,
    newYear,
    newYearLabel: seasonYear + 1,
  };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}
