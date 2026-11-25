import type { SortOrder, Types } from "mongoose";
import Transaction, {
  type TransactionCategory,
} from "../models/transactionModels.js";

export const TRANSACTION_SORTS = [
  "latest",
  "oldest",
  "aToZ",
  "zToA",
  "highest",
  "lowest",
] as const;

export type TransactionSort = (typeof TRANSACTION_SORTS)[number];

type TransactionQuery = {
  search: string;
  sort: TransactionSort;
  category?: TransactionCategory;
  page: number;
  limit: number;
};

const SORT_FIELDS: Record<TransactionSort, Record<string, SortOrder>> = {
  latest: { date: -1 },
  oldest: { date: 1 },
  aToZ: { name: 1 },
  zToA: { name: -1 },
  highest: { amount: -1 },
  lowest: { amount: 1 },
};

// The search box is plain text; regex characters in it must match literally.
const escapeRegex = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getTransactions = async (
  userId: Types.ObjectId,
  { search, sort, category, page, limit }: TransactionQuery,
) => {
  const filter = {
    user: userId,
    ...(category && { category }),
    ...(search && { name: { $regex: escapeRegex(search), $options: "i" } }),
  };

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      // _id breaks ties so equal dates/names/amounts keep a stable order
      // across pages.
      .sort({ ...SORT_FIELDS[sort], _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-user -__v")
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/** All-time money in and out, for the Overview page's Income and Expenses. */
export const getTransactionSummary = async (
  userId: Types.ObjectId,
): Promise<{ income: number; expenses: number }> => {
  const [totals] = await Transaction.aggregate<{
    income: number;
    expenses: number;
  }>([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        income: { $sum: { $cond: [{ $gt: ["$amount", 0] }, "$amount", 0] } },
        expenses: {
          $sum: { $cond: [{ $lt: ["$amount", 0] }, { $abs: "$amount" }, 0] },
        },
      },
    },
  ]);

  // Summing floats can leave values like 3814.2500000000005.
  return {
    income: Math.round((totals?.income ?? 0) * 100) / 100,
    expenses: Math.round((totals?.expenses ?? 0) * 100) / 100,
  };
};
