import mongoose, { type Types } from "mongoose";
import Recurring, {
  type IRecurring,
  type RecurringDocument,
  type RecurringKind,
} from "../models/recurringModels.js";
import Transaction from "../models/transactionModels.js";
import type { Rates } from "../models/exchangeRateModel.js";
import type { UserDocument } from "../models/userModel.js";
import AppError from "../utils/appError.js";
import { withCurrency, type Currency } from "../utils/currency.js";
import { getBalance } from "./balanceService.js";
import { addDays, monthRange, today as todayIn } from "./clock.js";
import { comparableAmount, getRates, sumIn } from "./rateService.js";
import {
  DUE_SOON_DAYS,
  advance,
  annualCost,
  dueState,
  monthlyCost,
  priceRoseRecently,
  rollForward,
  type DueState,
} from "./recurringSchedule.js";

export const RECURRING_SORTS = [
  "latest",
  "oldest",
  "aToZ",
  "zToA",
  "highest",
  "lowest",
] as const;
export type RecurringSort = (typeof RECURRING_SORTS)[number];

export const RECURRING_FILTERS = [
  "all",
  "active",
  "thisWeek",
  "dueSoon",
  "paid",
  "paused",
] as const;
export type RecurringFilter = (typeof RECURRING_FILTERS)[number];

type ListQuery = {
  kind: RecurringKind;
  search: string;
  sort: RecurringSort;
  filter: RecurringFilter;
  page: number;
  limit: number;
};

type GroupTotal = { count: number; total: number };

export type RecurringSummary = {
  /** What every total below is in. */
  currency: Currency;
  /** Average per month across active items: the design's "Total Bills". */
  monthlyEstimate: number;
  /** Marked paid (or received) this month. */
  paid: GroupTotal;
  /** Still to pay this month, overdue included. */
  upcoming: GroupTotal;
  /** Part of upcoming: due within 5 days. */
  dueSoon: GroupTotal;
  /** Part of upcoming: past the due date. */
  overdue: GroupTotal;
};

// "latest" means the soonest due date first, as in the design.
const SORT_FIELDS: Record<RecurringSort, Record<string, 1 | -1>> = {
  latest: { nextDue: 1 },
  oldest: { nextDue: -1 },
  aToZ: { name: 1 },
  zToA: { name: -1 },
  highest: { comparable: -1 },
  lowest: { comparable: 1 },
};

const escapeRegex = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** An item as the client sees it, with today's state and costs worked out. */
export const toView = (item: RecurringDocument | IRecurring, today: Date) => {
  const plain =
    "toJSON" in item ? (item as RecurringDocument).toJSON() : { ...item };

  return {
    ...plain,
    state: dueState(item, today),
    monthlyCost: monthlyCost(item.amount, item.cycle),
    annualCost: annualCost(item.amount, item.cycle),
    priceRoseRecently: priceRoseRecently(item, today),
  };
};

const filterFor = (filter: RecurringFilter, today: Date) => {
  switch (filter) {
    case "all":
      return {};
    case "active":
      return { status: "active" as const };
    case "thisWeek":
      return {
        status: "active" as const,
        nextDue: { $lte: addDays(today, 7) },
      };
    case "dueSoon":
      return {
        status: "active" as const,
        nextDue: { $lte: addDays(today, DUE_SOON_DAYS) },
      };
    case "paid":
      return { lastPaidAt: { $gte: monthRange(today).start } };
    case "paused":
      return { status: "paused" as const };
  }
};

const summarize = (
  items: IRecurring[],
  today: Date,
  currency: Currency,
  rates: Rates | null,
): RecurringSummary => {
  const { end } = monthRange(today);
  const group = (selected: IRecurring[]): GroupTotal => ({
    count: selected.length,
    total: sumIn(selected, currency, rates),
  });
  const active = items.filter((item) => item.status === "active");
  const states = new Map(active.map((item) => [item, dueState(item, today)]));
  const is = (item: IRecurring, ...wanted: DueState[]) =>
    wanted.includes(states.get(item)!);

  const paid = active.filter(
    (item) => item.lastPaidAt && item.lastPaidAt >= monthRange(today).start,
  );
  const upcoming = active.filter(
    (item) => !paid.includes(item) && item.nextDue < end,
  );

  return {
    currency,
    monthlyEstimate: sumIn(
      active.map((item) => ({
        amount: monthlyCost(item.amount, item.cycle),
        currency: item.currency,
      })),
      currency,
      rates,
    ),
    paid: group(paid),
    upcoming: group(upcoming),
    dueSoon: group(upcoming.filter((item) => is(item, "dueSoon"))),
    overdue: group(upcoming.filter((item) => is(item, "overdue"))),
  };
};

export const listRecurring = async (
  user: UserDocument,
  { kind, search, sort, filter, page, limit }: ListQuery,
) => {
  const today = todayIn(user.timezone);
  const base = { user: user._id, kind };
  const query = {
    ...base,
    ...(search && { name: { $regex: escapeRegex(search), $options: "i" } }),
    ...filterFor(filter, today),
  };

  const rates = await getRates();
  const byAmount = sort === "highest" || sort === "lowest";

  const [items, total, all] = await Promise.all([
    Recurring.aggregate<IRecurring>([
      { $match: query },
      ...(byAmount
        ? [{ $addFields: { comparable: comparableAmount(rates) } }]
        : []),
      { $sort: { ...SORT_FIELDS[sort], _id: 1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $unset: "comparable" },
    ]),
    Recurring.countDocuments(query),
    // The summary always covers every item, whatever the search or page.
    Recurring.find(base)
      .select("amount currency cycle status nextDue lastPaidAt trialEndsAt")
      .lean<IRecurring[]>(),
  ]);

  return {
    items: items.map((item) => toView(Recurring.hydrate(item), today)),
    summary: summarize(all.map(withCurrency), today, user.currency, rates),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const findOwned = async (
  user: UserDocument,
  id: string,
  session: mongoose.ClientSession | null = null,
): Promise<RecurringDocument> => {
  const item = await Recurring.findOne({ _id: id, user: user._id }).session(
    session,
  );
  if (!item) throw new AppError("No recurring item found with that ID", 404);
  return item;
};

/**
 * Records this cycle's payment: a transaction for the current price (money
 * out for a subscription, in for income), then moves the due date on.
 */
export const payRecurring = async (user: UserDocument, id: string) => {
  const rates = await getRates();

  return mongoose.connection.transaction(async (session) => {
    const item = await findOwned(user, id, session);
    if (item.status === "paused") {
      throw new AppError("Resume this item before marking it paid", 400);
    }

    const today = todayIn(user.timezone);
    const isSubscription = item.kind === "subscription";
    const available = await getBalance(user._id, item.currency, rates, session);
    if (isSubscription && available < item.amount) {
      throw new AppError("Not enough balance to pay this bill", 400);
    }

    const [transaction] = await Transaction.create(
      [
        {
          user: user._id,
          name: item.name,
          avatar: item.avatar,
          category: item.category,
          amount: isSubscription ? -item.amount : item.amount,
          currency: item.currency,
          date: today,
          recurring: true,
          recurringItem: item._id,
        },
      ],
      { session },
    );

    item.lastPaidAt = today;
    item.nextDue = advance(item.nextDue, item.cycle, item.anchor);
    if (item.trialEndsAt && item.trialEndsAt <= item.nextDue) {
      item.trialEndsAt = undefined;
    }
    await item.save({ session });

    return {
      item: toView(item, today),
      transaction,
      balance: await getBalance(user._id, user.currency, rates, session),
    };
  });
};

/**
 * Deleting the latest payment of a recurring item undoes it: the due date
 * goes back one cycle and "last paid" becomes the payment before it.
 */
export const undoPayment = async (
  transaction: { recurringItem?: Types.ObjectId | null; date: Date },
  session: mongoose.ClientSession,
): Promise<void> => {
  if (!transaction.recurringItem) return;

  const [item, newerOrSame, previous] = await Promise.all([
    Recurring.findById(transaction.recurringItem).session(session),
    Transaction.exists({
      recurringItem: transaction.recurringItem,
      date: { $gt: transaction.date },
    }).session(session),
    Transaction.findOne({ recurringItem: transaction.recurringItem })
      .sort({ date: -1 })
      .select("date")
      .session(session)
      .lean<{ date: Date }>(),
  ]);
  if (!item || newerOrSame) return;

  item.nextDue = advance(item.nextDue, item.cycle, item.anchor, -1);
  item.lastPaidAt = previous?.date;
  await item.save({ session });
};

/** Resuming skips the charges missed while paused, without inventing payments. */
export const resumeDueDate = (item: IRecurring, today: Date): Date =>
  rollForward(item.nextDue, item.cycle, item.anchor, today);

export const getHistory = async (user: UserDocument, id: string) => {
  const item = await findOwned(user, id);
  const payments = await Transaction.find({ recurringItem: item._id })
    .sort({ date: -1, _id: -1 })
    .limit(24)
    .select("name amount currency date")
    .lean();

  return { prices: item.prices, payments: payments.map(withCurrency) };
};

export const deleteRecurring = async (user: UserDocument, id: string) =>
  mongoose.connection.transaction(async (session) => {
    const item = await Recurring.findOneAndDelete(
      { _id: id, user: user._id },
      { session },
    );
    if (!item) throw new AppError("No recurring item found with that ID", 404);

    // Past payments stay in the history; only their link goes.
    await Transaction.updateMany(
      { recurringItem: item._id },
      { $unset: { recurringItem: 1 } },
      { session },
    );
  });
