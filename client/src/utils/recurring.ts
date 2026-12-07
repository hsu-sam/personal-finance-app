import type { Cycle, Recurring } from "../types/recurring";
import { formatDate } from "./date";

const ordinal = (day: number) => {
  const tens = day % 100;
  if (tens >= 11 && tens <= 13) return `${day}th`;
  return `${day}${["th", "st", "nd", "rd"][day % 10] ?? "th"}`;
};

const CYCLE_LABELS: Record<Cycle, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
};

const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const weekday = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  timeZone: "UTC",
});

/** "Monthly – 2nd", "Weekly – Mon", "Yearly – 12 Mar" or "Trial ends 4 Jan". */
export const dueLabel = (item: Recurring): string => {
  if (item.state === "trial" && item.trialEndsAt) {
    return `Trial ends ${dayMonth.format(new Date(item.trialEndsAt))}`;
  }
  const due = new Date(item.nextDue);
  const when =
    item.cycle === "weekly"
      ? weekday.format(due)
      : item.cycle === "monthly"
        ? ordinal(due.getUTCDate())
        : dayMonth.format(due);
  return `${CYCLE_LABELS[item.cycle]} – ${when}`;
};

export const cycleLabel = (cycle: Cycle) => CYCLE_LABELS[cycle];

export const STATE_LABELS: Record<Recurring["state"], string> = {
  paid: "Paid",
  dueSoon: "Due soon",
  overdue: "Overdue",
  upcoming: "Upcoming",
  trial: "Free trial",
  paused: "Paused",
};

export const formatReminderDays = (days: number[]) =>
  days.length === 0
    ? "Off"
    : [...days]
        .sort((a, b) => b - a)
        .map((day) => (day === 0 ? "on the day" : `${day}d`))
        .join(", ");

export { formatDate };
