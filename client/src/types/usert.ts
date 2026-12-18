import type { Currency } from "../utils/money";

export interface User {
  _id: string;
  name: string;
  email: string;
  /** Null when exchange rates are needed but unavailable. */
  balance: number | null;
  /** What the Overview and combined totals are shown in. */
  currency: Currency;
  isVerified: boolean;
  timezone: string;
  notifications: { email: boolean };
}

export interface MeResponse {
  status: "success" | "fail";
  data: {
    user: User;
  };
}
