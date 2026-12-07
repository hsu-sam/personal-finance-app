import {
  TRANSACTION_CATEGORIES,
  type TransactionCategory,
} from "../models/transactionModels.js";
import {
  TRANSACTION_SORTS,
  getTransactionSummary,
  getTransactions,
  type TransactionSort,
} from "../services/transactionService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const parsePositiveInt = (
  value: unknown,
  name: string,
  fallback: number,
): number => {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(`${name} must be a positive whole number`, 400);
  }
  return Number(value);
};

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
  const totals = await getTransactionSummary(req.user._id);
  const summary = { balance: req.user.balance, ...totals };

  res.status(200).json({ status: "success", data: { summary } });
});
