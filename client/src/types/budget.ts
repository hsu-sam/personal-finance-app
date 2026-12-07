export interface LatestSpending {
  name: string;
  avatar?: string;
  amount: number;
  date: string;
}

export interface Budgets {
  _id: string;
  category: string;
  maximum: number;
  theme: string;
  spent: number;
  remaining: number;
  progression: number;
  latestSpending: LatestSpending[];
}

export interface BudgetsData {
  budgets: Budgets[];
  summary: {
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
  theme: string;
}
