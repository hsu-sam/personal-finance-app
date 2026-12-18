import type { Currency } from "../utils/money";
import type { Transaction } from "./transaction";

export interface SummaryResponse {
  status: "success" | "fail";
  data: {
    summary: {
      /** Everything here, latest included, is converted to it. */
      currency: Currency;
      balance: number;
      income: number;
      expenses: number;
      latest: Transaction[];
    };
  };
}
