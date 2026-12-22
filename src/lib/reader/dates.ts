/*
 * Dates shown in the reader. Every function takes `now` and `timeZone` instead of
 * reading them itself: the server (UTC in production) and the browser must produce the
 * same text, otherwise React reports a hydration mismatch and "Today" can be wrong.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** Name of the cookie where the browser stores its time zone for the server. */
export const TIME_ZONE_COOKIE = "tz";

/** The cookie comes from the browser: anything that is not a real time zone becomes UTC. */
export function safeTimeZone(value: string | undefined): string {
  if (!value) return "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    return "UTC";
  }
}

/** Calendar date in the given time zone, as year, month (1-12) and a day count that can be subtracted. */
function calendarDay(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(iso));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const [year, month, day] = [get("year"), get("month"), get("day")];
  return { year, month, dayNumber: Date.UTC(year, month - 1, day) / DAY_MS };
}

/** Heading an article goes under: Today, Yesterday, This Week, then one per month. */
export function sectionLabel(iso: string, now: string, timeZone: string): string {
  const date = calendarDay(iso, timeZone);
  const today = calendarDay(now, timeZone);
  const days = today.dayNumber - date.dayNumber;
  // Some feeds announce items in advance: a future date goes with today.
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return "This Week";
  return new Intl.DateTimeFormat("en", { timeZone, month: "long", year: date.year === today.year ? undefined : "numeric" }).format(new Date(iso));
}

/** "Tuesday 22 December" */
export function dayTitle(now: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long" }).format(new Date(now)).replace(",", "");
}

const UNITS: [name: string, seconds: number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

/** Age of an article: "8 hours", "1 day", "now". */
export function age(iso: string, now: string): string {
  const seconds = (new Date(now).getTime() - new Date(iso).getTime()) / 1000;
  for (const [name, size] of UNITS) {
    const count = Math.floor(seconds / size);
    if (count >= 1) return `${count} ${name}${count > 1 ? "s" : ""}`;
  }
  return "now";
}

/** 102 → "1:42", 3723 → "1:02:03" */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}` : `${minutes}:${pad(seconds % 60)}`;
}
