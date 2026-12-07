import type { Types } from "mongoose";
import Budget, { type BudgetDocument } from "../models/budgetModels.js";
import type { ThemeColor } from "../models/themes.js";
import Transaction, {
  type TransactionCategory,
} from "../models/transactionModels.js";
import { getReferenceDate } from "./referenceDate.js";

const LATEST_SPENDING_COUNT = 3;

type LatestTransaction = {
  name: string;
  avatar?: string;
  amount: number;
  date: Date;
};

export type BudgetWithSpending = {
  _id: Types.ObjectId;
  category: TransactionCategory;
  maximum: number;
  theme: ThemeColor;
  spent: number;
  remaining: number;
  progression: number;
  latestSpending: LatestTransaction[];
};

export type BudgetsSummary = {
  totalSpent: number;
  totalLimit: number;
};

const roundCents = (amount: number): number => Math.round(amount * 100) / 100;

/** Money spent per category during the reference date's month (UTC). */
const spentByCategory = async (
  userId: Types.ObjectId,
  categories: TransactionCategory[],
): Promise<Map<TransactionCategory, number>> => {
  const today = await getReferenceDate(userId);
  if (!today) return new Map();

  const monthStart = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1),
  );
  const nextMonthStart = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1),
  );

  const totals = await Transaction.aggregate<{
    _id: TransactionCategory;
    spent: number;
  }>([
    {
      $match: {
        user: userId,
        category: { $in: categories },
        amount: { $lt: 0 },
        date: { $gte: monthStart, $lt: nextMonthStart },
      },
    },
    { $group: { _id: "$category", spent: { $sum: { $abs: "$amount" } } } },
  ]);

  return new Map(totals.map(({ _id, spent }) => [_id, roundCents(spent)]));
};

export const addSpending = async (
  userId: Types.ObjectId,
  budgets: BudgetDocument[],
): Promise<BudgetWithSpending[]> => {
  const categories = budgets.map((budget) => budget.category);

  const [spent, latest] = await Promise.all([
    spentByCategory(userId, categories),
    Promise.all(
      categories.map((category) =>
        Transaction.find({ user: userId, category })
          .sort({ date: -1 })
          .limit(LATEST_SPENDING_COUNT)
          .select("-_id name avatar amount date")
          .lean<LatestTransaction[]>(),
      ),
    ),
  ]);

  return budgets.map((budget, index) => {
    const budgetSpent = spent.get(budget.category) ?? 0;

    return {
      _id: budget._id,
      category: budget.category,
      maximum: budget.maximum,
      theme: budget.theme,
      spent: budgetSpent,
      remaining: roundCents(Math.max(budget.maximum - budgetSpent, 0)),
      progression: Math.min(
        roundCents((budgetSpent / budget.maximum) * 100),
        100,
      ),
      latestSpending: latest[index],
    };
  });
};

export const getBudgetsWithSummary = async (
  userId: Types.ObjectId,
): Promise<{ budgets: BudgetWithSpending[]; summary: BudgetsSummary }> => {
  const budgetDocs = await Budget.find({ user: userId }).sort({ _id: 1 });
  const budgets = await addSpending(userId, budgetDocs);

  return {
    budgets,
    summary: {
      totalSpent: roundCents(
        budgets.reduce((sum, budget) => sum + budget.spent, 0),
      ),
      totalLimit: roundCents(
        budgets.reduce((sum, budget) => sum + budget.maximum, 0),
      ),
    },
  };
};
