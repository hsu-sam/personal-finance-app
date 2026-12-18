import mongoose from "mongoose";
import Transaction, {
  TRANSACTION_CATEGORIES,
  type TransactionCategory,
} from "../models/transactionModels.js";
import { today } from "../services/clock.js";
import { undoPayment } from "../services/recurringService.js";
import {
  TRANSACTION_SORTS,
  getTransactionSummary,
  getTransactions,
  type TransactionSort,
} from "../services/transactionService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import type { Currency } from "../utils/currency.js";
import { roundCents } from "../utils/money.js";
import { parseCurrency, parseDay, parsePositiveInt } from "../utils/parse.js";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export const getAllTransactions = catchAsync(async (req, res) => {
  const { search = "", sort = "latest", category, page, limit } = req.query;

  if (typeof search !== "string") {
    throw new AppError("search must be text", 400);
  }
  if (!TRANSACTION_SORTS.includes(sort as TransactionSort)) {
    throw new AppError(
      `sort must be one of: ${TRANSACTION_SORTS.join(", ")}`,
      400,
    );
  }
  // "All Transactions" in the dropdown means no category filter.
  if (
    category !== undefined &&
    !TRANSACTION_CATEGORIES.includes(category as TransactionCategory)
  ) {
    throw new AppError(`${String(category)} is not a valid category`, 400);
  }

  const result = await getTransactions(req.user._id, {
    search: search.trim(),
    sort: sort as TransactionSort,
    category: category as TransactionCategory | undefined,
    page: parsePositiveInt(page, "page", 1),
    limit: Math.min(parsePositiveInt(limit, "limit", DEFAULT_LIMIT), MAX_LIMIT),
  });

  res.status(200).json({
    status: "success",
    results: result.transactions.length,
    data: result,
  });
});

export const getSummary = catchAsync(async (req, res) => {
  const summary = await getTransactionSummary(req.user);

  res.status(200).json({ status: "success", data: { summary } });
});

/** Negative for money out, positive for money in; never zero. */
const parseSignedAmount = (value: unknown): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new AppError("Amount must be a number", 400);
  }
  const amount = roundCents(value);
  if (amount === 0) throw new AppError("Amount cannot be zero", 400);
  return amount;
};

/** A day no later than the user's today. */
const parsePastDay = (value: unknown, timezone: string): Date => {
  const day = parseDay(value, "Date");
  if (day > today(timezone)) {
    throw new AppError("Date cannot be in the future", 400);
  }
  return day;
};

type TransactionInput = {
  name?: string;
  amount?: number;
  currency?: Currency;
  category?: TransactionCategory;
  date?: Date;
  note?: string;
};

/**
 * Only these fields come from the client; the model validates name, category
 * and note. `recurring` and `excludeFromStats` are set by the server only.
 */
const parseInput = (
  body: Record<string, unknown>,
  timezone: string,
): TransactionInput => ({
  ...(body.name !== undefined && { name: body.name as string }),
  ...(body.amount !== undefined && { amount: parseSignedAmount(body.amount) }),
  ...(body.currency !== undefined && {
    currency: parseCurrency(body.currency),
  }),
  ...(body.category !== undefined && {
    category: body.category as TransactionCategory,
  }),
  ...(body.date !== undefined && { date: parsePastDay(body.date, timezone) }),
  ...(body.note !== undefined && { note: body.note as string }),
});

export const createTransaction = catchAsync(async (req, res) => {
  const input = parseInput(req.body, req.user.timezone);
  if (input.amount === undefined) {
    throw new AppError("Amount is required", 400);
  }

  const transaction = await Transaction.create({
    date: today(req.user.timezone),
    currency: req.user.currency,
    ...input,
    user: req.user._id,
  });

  res.status(201).json({ status: "success", data: { transaction } });
});

// The balance is calculated from transactions, so editing or deleting one
// corrects it without any extra writes.
export const updateTransaction = catchAsync(async (req, res) => {
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    parseInput(req.body, req.user.timezone),
    { returnDocument: "after", runValidators: true },
  );

  if (!transaction)
    throw new AppError("No transaction found with that ID", 404);

  res.status(200).json({ status: "success", data: { transaction } });
});

export const deleteTransaction = catchAsync(async (req, res) => {
  await mongoose.connection.transaction(async (session) => {
    const transaction = await Transaction.findOneAndDelete(
      { _id: req.params.id, user: req.user._id },
      { session },
    );
    if (!transaction) {
      throw new AppError("No transaction found with that ID", 404);
    }

    // Deleting a bill's latest payment marks the bill unpaid again.
    await undoPayment(transaction, session);
  });

  res.status(204).json({ status: "success", data: null });
});
