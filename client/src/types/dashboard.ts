import type { Transaction } from "./transaction";

export interface SummaryResponse {
  status: "success" | "fail";
  data: {
    summary: {
      balance: number;
      income: number;
      expenses: number;
      latest: Transaction[];
    };
  };
}
