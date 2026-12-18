import type { Types } from "mongoose";
import Transaction, {
  type TransactionCategory,
} from "../models/transactionModels.js";
import type { UserDocument } from "../models/userModel.js";
import {
  CURRENCY_OR_DEFAULT,
  withCurrency,
  type Currency,
} from "../utils/currency.js";
import { getBalance } from "./balanceService.js";
import { monthRange, today } from "./clock.js";
import { comparableAmount, convert, getRates, sumIn } from "./rateService.js";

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

const SORT_FIELDS: Record<TransactionSort, Record<string, 1 | -1>> = {
  latest: { date: -1 },
  oldest: { date: 1 },
  aToZ: { name: 1 },
  zToA: { name: -1 },
  highest: { comparable: -1 },
  lowest: { comparable: 1 },
};

// The search box is plain text; regex characters in it must match literally.
const escapeRegex = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "55.5", "₦55.50" or "-55.5" also find transactions of that amount, in or out.
const AMOUNT_SEARCH = /^-?[$€₦]?(\d+(?:\.\d{1,2})?)$/;

const searchFilter = (search: string) => {
  if (!search) return {};

  const byName = { name: { $regex: escapeRegex(search), $options: "i" } };
  const amount = search.replace(/,/g, "").match(AMOUNT_SEARCH)?.[1];
  if (!amount) return byName;

  const value = Number(amount);
  return { $or: [byName, { amount: { $in: [value, -value] } }] };
};

export const getTransactions = async (
  userId: Types.ObjectId,
  { search, sort, category, page, limit }: TransactionQuery,
) => {
  const filter = {
    user: userId,
    ...(category && { category }),
    ...searchFilter(search),
  };

  const byAmount = sort === "highest" || sort === "lowest";
  const comparable = byAmount && comparableAmount(await getRates());

  const [transactions, total] = await Promise.all([
    Transaction.aggregate([
      { $match: filter },
      ...(byAmount ? [{ $addFields: { comparable } }] : []),
      // _id breaks ties so equal dates/names/amounts keep a stable order
      // across pages.
      { $sort: { ...SORT_FIELDS[sort], _id: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $addFields: { currency: CURRENCY_OR_DEFAULT } },
      { $unset: ["user", "__v", "comparable"] },
    ]),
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

const LATEST_COUNT = 5;

/**
 * The Overview's figures: the calculated balance, money in and out during the
 * user's current month (balance adjustments left out), and the newest
 * transactions, all converted to the user's currency.
 */
export const getTransactionSummary = async (user: UserDocument) => {
  const { start, end } = monthRange(today(user.timezone));

  const { currency } = user;
  const rates = await getRates();

  const [balance, totals, latest] = await Promise.all([
    getBalance(user._id, currency, rates),
    Transaction.aggregate<{
      _id: Currency;
      income: number;
      expenses: number;
    }>([
      {
        $match: {
          user: user._id,
          excludeFromStats: { $ne: true },
          date: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: CURRENCY_OR_DEFAULT,
          income: { $sum: { $cond: [{ $gt: ["$amount", 0] }, "$amount", 0] } },
          expenses: {
            $sum: { $cond: [{ $lt: ["$amount", 0] }, { $abs: "$amount" }, 0] },
          },
        },
      },
    ]),
    Transaction.find({ user: user._id })
      .sort({ date: -1, _id: -1 })
      .limit(LATEST_COUNT)
      .select("-user -__v")
      .lean(),
  ]);

  const total = (field: "income" | "expenses") =>
    sumIn(
      totals.map((group) => ({ currency: group._id, amount: group[field] })),
      currency,
      rates,
    );

  return {
    currency,
    balance,
    income: total("income"),
    expenses: total("expenses"),
    latest: latest.map(withCurrency).map((transaction) => ({
      ...transaction,
      amount: convert(
        transaction.amount,
        transaction.currency,
        currency,
        rates,
      ),
      currency,
    })),
  };
};
