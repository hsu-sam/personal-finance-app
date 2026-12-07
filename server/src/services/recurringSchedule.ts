import type { Cycle, IRecurring } from "../models/recurringModels.js";
import { roundCents } from "../utils/money.js";
import { addDays, addMonths, daysBetween } from "./clock.js";

export const DUE_SOON_DAYS = 5;
const PRICE_CHANGE_RECENT_DAYS = 90;

const MONTHS_PER_CYCLE: Record<Exclude<Cycle, "weekly">, number> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

/** The due date `steps` cycles after `day` (or before, when negative). */
export const advance = (
  day: Date,
  cycle: Cycle,
  anchor: Date,
  steps = 1,
): Date =>
  cycle === "weekly"
    ? addDays(day, 7 * steps)
    : addMonths(day, MONTHS_PER_CYCLE[cycle] * steps, anchor.getUTCDate());

/** The first due date on or after `today`, keeping the cycle's rhythm. */
export const rollForward = (
  nextDue: Date,
  cycle: Cycle,
  anchor: Date,
  today: Date,
): Date => {
  let due = nextDue;
  while (due < today) due = advance(due, cycle, anchor);
  return due;
};

/** What a cycle's amount costs per month and per year, on average. */
export const monthlyCost = (amount: number, cycle: Cycle): number =>
  roundCents(
    cycle === "weekly" ? (amount * 52) / 12 : amount / MONTHS_PER_CYCLE[cycle],
  );

export const annualCost = (amount: number, cycle: Cycle): number =>
  roundCents(
    cycle === "weekly" ? amount * 52 : amount * (12 / MONTHS_PER_CYCLE[cycle]),
  );

/** The price that applied on `day`: the latest change starting on or before it. */
export const priceOn = (
  { amount, prices }: Pick<IRecurring, "amount" | "prices">,
  day: Date,
): number =>
  prices.findLast((change) => change.from <= day)?.amount ??
  prices[0]?.amount ??
  amount;

export type DueState =
  "paused" | "trial" | "overdue" | "dueSoon" | "paid" | "upcoming";

const sameMonth = (a: Date, b: Date) =>
  a.getUTCFullYear() === b.getUTCFullYear() &&
  a.getUTCMonth() === b.getUTCMonth();

/**
 * Where an item stands today. Paid means a payment was marked this month and
 * the next charge isn't close yet.
 */
export const dueState = (
  item: Pick<IRecurring, "status" | "trialEndsAt" | "nextDue" | "lastPaidAt">,
  today: Date,
): DueState => {
  if (item.status === "paused") return "paused";
  if (item.trialEndsAt && today < item.trialEndsAt) return "trial";

  const days = daysBetween(today, item.nextDue);
  if (days < 0) return "overdue";
  if (days <= DUE_SOON_DAYS) return "dueSoon";
  if (item.lastPaidAt && sameMonth(item.lastPaidAt, today)) return "paid";
  return "upcoming";
};

/** True when the price went up in the last 90 days. */
export const priceRoseRecently = (
  { prices }: Pick<IRecurring, "prices">,
  today: Date,
): boolean => {
  const [previous, latest] = prices.slice(-2);
  return Boolean(
    previous &&
    latest &&
    latest.amount > previous.amount &&
    daysBetween(latest.from, today) <= PRICE_CHANGE_RECENT_DAYS,
  );
};
