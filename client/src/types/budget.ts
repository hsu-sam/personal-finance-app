import type { Currency } from "../utils/money";

export interface LatestSpending {
  name: string;
  avatar?: string;
  amount: number;
  currency: Currency;
  date: string;
}

export interface Budgets {
  _id: string;
  category: string;
  maximum: number;
  currency: Currency;
  theme: string;
  spent: number;
  remaining: number;
  progression: number;
  /** In the user's currency, for combined totals. */
  displaySpent: number;
  displayMaximum: number;
  latestSpending: LatestSpending[];
}

export interface BudgetsData {
  budgets: Budgets[];
  summary: {
    currency: Currency;
    totalSpent: number;
    totalLimit: number;
  };
}

export interface BudgetsResponse {
  status: "success" | "fail";
  results: number;
  data: BudgetsData;
}

export interface BudgetPayload {
  category: string;
  maximum: number;
  currency: Currency;
  theme: string;
}
