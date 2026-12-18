import type { Currency } from "../utils/money";

export interface Pots {
  _id: string;
  user: string;
  name: string;
  target: number;
  /** Of both target and total. */
  currency: Currency;
  total: number;
  /** The total in the user's currency. */
  displayTotal: number;
  progression: number;
  theme: string;
}

export interface PotsResponse {
  status: "success" | "fail";
  results: number;
  total_saved: number;
  data: {
    pots: Pots[];
    /** What total_saved is in. */
    currency: Currency;
    total_saved: number;
  };
}

export interface PotResponse {
  status: "success" | "fail";
  data: {
    pot: Pots;
  };
}

export interface PotPayload {
  name: string;
  target: number;
  currency: Currency;
  theme: string;
}

export interface TransferPotPayload {
  amount: number | null;
}
