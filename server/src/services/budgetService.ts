import type { Types } from "mongoose";
import Budget, { type BudgetDocument } from "../models/budgetModels.js";
import type { ThemeColor } from "../models/themes.js";
import Transaction, {
  type TransactionCategory,
} from "../models/transactionModels.js";
import type { UserDocument } from "../models/userModel.js";
import {
  CURRENCY_OR_DEFAULT,
  withCurrency,
  type Currency,
} from "../utils/currency.js";
import { roundCents } from "../utils/money.js";
import { monthRange, today } from "./clock.js";
import {
  convert,
  getRates,
  sumIn,
  type CurrencyAmount,
} from "./rateService.js";

const LATEST_SPENDING_COUNT = 3;

type LatestTransaction = {
  name: string;
  avatar?: string;
  amount: number;
  currency: Currency;
  date: Date;
};

export type BudgetWithSpending = {
  _id: Types.ObjectId;
  category: TransactionCategory;
  maximum: number;
  /** Applies to maximum, spent and remaining. */
  currency: Currency;
  theme: ThemeColor;
  spent: number;
  remaining: number;
  progression: number;
  /** `spent` and `maximum` in the user's currency, for combined totals. */
  displaySpent: number;
  displayMaximum: number;
  latestSpending: LatestTransaction[];
};

export type BudgetsSummary = {
  currency: Currency;
  totalSpent: number;
  totalLimit: number;
};

/** Money spent per category and currency during the user's current month. */
const spentByCategory = async (
  user: UserDocument,
  categories: TransactionCategory[],
): Promise<Map<TransactionCategory, CurrencyAmount[]>> => {
  const { start, end } = monthRange(today(user.timezone));

  const totals = await Transaction.aggregate<{
    _id: TransactionCategory;
    spent: CurrencyAmount[];
  }>([
    {
      $match: {
        user: user._id,
        category: { $in: categories },
        amount: { $lt: 0 },
        excludeFromStats: { $ne: true },
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: { category: "$category", currency: CURRENCY_OR_DEFAULT },
        amount: { $sum: { $abs: "$amount" } },
      },
    },
    {
      $group: {
        _id: "$_id.category",
        spent: { $push: { currency: "$_id.currency", amount: "$amount" } },
      },
    },
  ]);

  return new Map(totals.map(({ _id, spent }) => [_id, spent]));
};

export const addSpending = async (
  user: UserDocument,
  budgets: BudgetDocument[],
): Promise<BudgetWithSpending[]> => {
  const categories = budgets.map((budget) => budget.category);

  const [rates, spent, latest] = await Promise.all([
    getRates(),
    spentByCategory(user, categories),
    Promise.all(
      categories.map((category) =>
        Transaction.find({
          user: user._id,
          category,
          excludeFromStats: { $ne: true },
        })
          .sort({ date: -1 })
          .limit(LATEST_SPENDING_COUNT)
          .select("-_id name avatar amount currency date")
          .lean<LatestTransaction[]>(),
      ),
    ),
  ]);

  return budgets.map((budget, index) => {
    const { currency } = budget;
    const spending = spent.get(budget.category) ?? [];
    const budgetSpent = sumIn(spending, currency, rates);

    return {
      _id: budget._id,
      category: budget.category,
      maximum: budget.maximum,
      currency,
      theme: budget.theme,
      spent: budgetSpent,
      remaining: roundCents(Math.max(budget.maximum - budgetSpent, 0)),
      progression: Math.min(
        roundCents((budgetSpent / budget.maximum) * 100),
        100,
      ),
      displaySpent: sumIn(spending, user.currency, rates),
      displayMaximum: convert(budget.maximum, currency, user.currency, rates),
      latestSpending: latest[index].map(withCurrency),
    };
  });
};

export const getBudgetsWithSummary = async (
  user: UserDocument,
): Promise<{ budgets: BudgetWithSpending[]; summary: BudgetsSummary }> => {
  const budgetDocs = await Budget.find({ user: user._id }).sort({ _id: 1 });
  const budgets = await addSpending(user, budgetDocs);

  return {
    budgets,
    summary: {
      currency: user.currency,
      totalSpent: roundCents(
        budgets.reduce((sum, budget) => sum + budget.displaySpent, 0),
      ),
      totalLimit: roundCents(
        budgets.reduce((sum, budget) => sum + budget.displayMaximum, 0),
      ),
    },
  };
};
