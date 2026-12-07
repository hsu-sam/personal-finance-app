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
