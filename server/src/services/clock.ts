/**
 * Dates without a time of day (a transaction's day, a due date, "today") are
 * stored as UTC midnight of that calendar day, and the client shows them in
 * UTC. "Today" is the user's own calendar date, read in their timezone, so a
 * user in Lagos and one in Los Angeles each see their local day.
 */

export const DEFAULT_TIMEZONE = "UTC";

export const isValidTimezone = (timezone: string): boolean => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

/** The calendar day `instant` falls on in `timezone`, as UTC midnight. */
export const calendarDay = (instant: Date, timezone: string): Date => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);

  return new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
};

/** `now` is for tests and the reminder job's simulated time. */
export const today = (timezone: string, now: Date = new Date()): Date =>
  calendarDay(now, timezone);

/** First day of `day`'s month, and first day of the next month. */
export const monthRange = (day: Date): { start: Date; end: Date } => ({
  start: new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), 1)),
  end: new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 1)),
});

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const addDays = (day: Date, days: number): Date =>
  new Date(day.getTime() + days * MS_PER_DAY);

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export const daysBetween = (from: Date, to: Date): number =>
  Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);

/**
 * `months` months after `day`, on `anchorDay` or the month's last day when it
 * is shorter. Keeping the anchor stops drift: 31 Jan → 28 Feb → 31 Mar.
 */
export const addMonths = (
  day: Date,
  months: number,
  anchorDay: number,
): Date => {
  const year = day.getUTCFullYear();
  const month = day.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(anchorDay, lastDay)));
};

/** The hour of the day (0–23) `instant` falls on in `timezone`. */
export const localHour = (instant: Date, timezone: string): number =>
  Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      hourCycle: "h23",
    }).format(instant),
  );
