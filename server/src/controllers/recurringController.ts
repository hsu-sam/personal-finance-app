import type { Types } from "mongoose";
import {
  RECURRING_KINDS,
  type IRecurring,
  type RecurringKind,
} from "../models/recurringModels.js";
import Recurring from "../models/recurringModels.js";
import { today as todayIn } from "../services/clock.js";
import {
  RECURRING_FILTERS,
  RECURRING_SORTS,
  deleteRecurring,
  findOwned,
  getHistory,
  listRecurring,
  payRecurring,
  resumeDueDate,
  toView,
} from "../services/recurringService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import { parseAmount } from "../utils/money.js";
import {
  parseCurrency,
  parseDay,
  parseOneOf,
  parsePositiveInt,
} from "../utils/parse.js";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const parseKind = (value: unknown): RecurringKind =>
  parseOneOf(value, RECURRING_KINDS, "kind", "subscription");

/**
 * The fields a client may set. Validation of name, category, theme, cycle,
 * reminder days and note is left to the model.
 */
type RecurringInput = Partial<
  Pick<
    IRecurring,
    | "name"
    | "currency"
    | "category"
    | "theme"
    | "cycle"
    | "reminderDays"
    | "note"
  >
> & {
  amount?: number;
  nextDue?: Date;
  trialEndsAt?: Date | null;
  status?: IRecurring["status"];
};

const parseInput = (body: Record<string, unknown>): RecurringInput => ({
  ...(body.name !== undefined && { name: body.name as string }),
  ...(body.currency !== undefined && {
    currency: parseCurrency(body.currency),
  }),
  ...(body.category !== undefined && {
    category: body.category as IRecurring["category"],
  }),
  ...(body.theme !== undefined && { theme: body.theme as IRecurring["theme"] }),
  ...(body.cycle !== undefined && { cycle: body.cycle as IRecurring["cycle"] }),
  ...(body.reminderDays !== undefined && {
    reminderDays: body.reminderDays as number[],
  }),
  ...(body.note !== undefined && { note: body.note as string }),
  ...(body.amount !== undefined && { amount: parseAmount(body.amount) }),
  ...(body.nextDue !== undefined && {
    nextDue: parseDay(body.nextDue, "Next due date"),
  }),
  ...(body.trialEndsAt !== undefined && {
    trialEndsAt:
      body.trialEndsAt === null
        ? null
        : parseDay(body.trialEndsAt, "Trial end date"),
  }),
  ...(body.status !== undefined && {
    status: parseOneOf(
      body.status,
      ["active", "paused"] as const,
      "status",
      "active",
    ),
  }),
});

/**
 * Names are unique per kind, ignoring case. The index enforces it, but its
 * error can only show an internal key, so check first for a clear message.
 */
const assertNameFree = async (
  user: Types.ObjectId,
  kind: RecurringKind,
  name: string | undefined,
  exceptId?: Types.ObjectId,
): Promise<void> => {
  if (!name?.trim()) return;
  const taken = await Recurring.exists({
    user,
    kind,
    name: name.trim(),
    ...(exceptId && { _id: { $ne: exceptId } }),
  }).collation({ locale: "en", strength: 2 });
  if (taken) {
    throw new AppError(`You already track "${name.trim()}".`, 409);
  }
};

export const getAllRecurring = catchAsync(async (req, res) => {
  const { search = "", sort, filter, kind, page, limit } = req.query;
  if (typeof search !== "string") {
    throw new AppError("search must be text", 400);
  }

  const result = await listRecurring(req.user, {
    kind: parseKind(kind),
    search: search.trim(),
    sort: parseOneOf(sort, RECURRING_SORTS, "sort", "latest"),
    filter: parseOneOf(filter, RECURRING_FILTERS, "filter", "all"),
    page: parsePositiveInt(page, "page", 1),
    limit: Math.min(parsePositiveInt(limit, "limit", DEFAULT_LIMIT), MAX_LIMIT),
  });

  res.status(200).json({
    status: "success",
    results: result.items.length,
    data: result,
  });
});

export const createRecurring = catchAsync(async (req, res) => {
  const { amount, nextDue, trialEndsAt, status, ...rest } = parseInput(
    req.body,
  );
  if (amount === undefined) throw new AppError("Amount is required", 400);

  // A trial's first charge is the day it ends.
  const firstDue = nextDue ?? trialEndsAt ?? undefined;
  if (!firstDue) throw new AppError("Next due date is required", 400);

  const today = todayIn(req.user.timezone);
  const kind = parseKind(req.body.kind);
  await assertNameFree(req.user._id, kind, rest.name);
  const item = await Recurring.create({
    currency: req.user.currency,
    ...rest,
    user: req.user._id,
    kind,
    amount,
    prices: [{ amount, from: today }],
    anchor: firstDue,
    nextDue: firstDue,
    ...(trialEndsAt && { trialEndsAt }),
    ...(status && { status }),
  });

  res
    .status(201)
    .json({ status: "success", data: { item: toView(item, today) } });
});

export const updateRecurring = catchAsync(async (req, res) => {
  const item = await findOwned(req.user, String(req.params.id));
  const today = todayIn(req.user.timezone);
  const { amount, currency, nextDue, trialEndsAt, status, cycle, ...rest } =
    parseInput(req.body);

  await assertNameFree(req.user._id, item.kind, rest.name, item._id);
  item.set(rest);

  // A new due date or cycle restarts the rhythm from that day.
  if (cycle) item.cycle = cycle;
  if (nextDue) {
    item.nextDue = nextDue;
    item.anchor = nextDue;
  }

  if (trialEndsAt === null) item.trialEndsAt = undefined;
  else if (trialEndsAt) item.trialEndsAt = trialEndsAt;

  // Prices in different currencies can't be compared, so the history restarts.
  if (currency && currency !== item.currency) {
    item.currency = currency;
    item.amount = amount ?? item.amount;
    item.prices = [{ amount: item.amount, from: today }];
  }
  // A new price applies from the next charge; earlier payments keep theirs.
  else if (amount !== undefined && amount !== item.amount) {
    const from = item.nextDue;
    const last = item.prices.at(-1);
    if (last && last.from.getTime() === from.getTime()) last.amount = amount;
    else item.prices.push({ amount, from });
    item.amount = amount;
  }

  if (status && status !== item.status) {
    if (status === "active") item.nextDue = resumeDueDate(item, today);
    item.status = status;
  }

  await item.save();

  res
    .status(200)
    .json({ status: "success", data: { item: toView(item, today) } });
});

export const payRecurringItem = catchAsync(async (req, res) => {
  const result = await payRecurring(req.user, String(req.params.id));

  res.status(200).json({ status: "success", data: result });
});

export const getRecurringHistory = catchAsync(async (req, res) => {
  const history = await getHistory(req.user, String(req.params.id));

  res.status(200).json({ status: "success", data: history });
});

export const deleteRecurringItem = catchAsync(async (req, res) => {
  await deleteRecurring(req.user, String(req.params.id));

  res.status(204).json({ status: "success", data: null });
});
