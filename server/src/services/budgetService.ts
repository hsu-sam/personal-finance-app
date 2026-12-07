import type { Types } from "mongoose";
import Budget, { type BudgetDocument } from "../models/budgetModels.js";
import type { ThemeColor } from "../models/themes.js";
import Transaction, {
  type TransactionCategory,
} from "../models/transactionModels.js";
import type { UserDocument } from "../models/userModel.js";
import { roundCents } from "../utils/money.js";
import { monthRange, today } from "./clock.js";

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

/** Money spent per category during the user's current month. */
const spentByCategory = async (
  user: UserDocument,
  categories: TransactionCategory[],
): Promise<Map<TransactionCategory, number>> => {
  const { start, end } = monthRange(today(user.timezone));

  const totals = await Transaction.aggregate<{
    _id: TransactionCategory;
    spent: number;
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
    { $group: { _id: "$category", spent: { $sum: { $abs: "$amount" } } } },
  ]);

  return new Map(totals.map(({ _id, spent }) => [_id, roundCents(spent)]));
};

export const addSpending = async (
  user: UserDocument,
  budgets: BudgetDocument[],
): Promise<BudgetWithSpending[]> => {
  const categories = budgets.map((budget) => budget.category);

  const [spent, latest] = await Promise.all([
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
  user: UserDocument,
): Promise<{ budgets: BudgetWithSpending[]; summary: BudgetsSummary }> => {
  const budgetDocs = await Budget.find({ user: user._id }).sort({ _id: 1 });
  const budgets = await addSpending(user, budgetDocs);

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
