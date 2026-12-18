import type { Currency } from "../utils/money";
import type { Pagination } from "./transaction";

export type RecurringKind = "subscription" | "income";
export type Cycle = "weekly" | "monthly" | "quarterly" | "yearly";
export type DueState =
  "paused" | "trial" | "overdue" | "dueSoon" | "paid" | "upcoming";

export const RECURRING_SORTS = [
  { value: "latest", label: "Due soonest" },
  { value: "oldest", label: "Due latest" },
  { value: "aToZ", label: "A to Z" },
  { value: "zToA", label: "Z to A" },
  { value: "highest", label: "Highest" },
  { value: "lowest", label: "Lowest" },
] as const;
export type RecurringSort = (typeof RECURRING_SORTS)[number]["value"];

export const RECURRING_FILTERS = [
  { value: "all", label: "All" },
  { value: "thisWeek", label: "Renews this week" },
  { value: "dueSoon", label: "Due soon" },
  { value: "paid", label: "Paid" },
  { value: "paused", label: "Paused" },
] as const;
export type RecurringFilter = (typeof RECURRING_FILTERS)[number]["value"];

export const CYCLES: { value: Cycle; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
];

export interface PriceChange {
  amount: number;
  from: string;
}

export interface Recurring {
  _id: string;
  kind: RecurringKind;
  name: string;
  avatar?: string;
  category: string;
  theme?: string;
  cycle: Cycle;
  anchor: string;
  nextDue: string;
  lastPaidAt?: string;
  amount: number;
  currency: Currency;
  prices: PriceChange[];
  trialEndsAt?: string;
  status: "active" | "paused";
  reminderDays: number[];
  note?: string;
  state: DueState;
  monthlyCost: number;
  annualCost: number;
  priceRoseRecently: boolean;
}

export interface GroupTotal {
  count: number;
  total: number;
}

export interface RecurringSummary {
  currency: Currency;
  monthlyEstimate: number;
  paid: GroupTotal;
  upcoming: GroupTotal;
  dueSoon: GroupTotal;
  overdue: GroupTotal;
}

export interface RecurringQuery {
  kind: RecurringKind;
  search: string;
  sort: RecurringSort;
  /** "active" leaves paused items out; it has no chip on the page. */
  filter: RecurringFilter | "active";
  page: number;
  limit?: number;
}

export interface RecurringListResponse {
  status: "success";
  data: {
    items: Recurring[];
    summary: RecurringSummary;
    pagination: Pagination;
  };
}

export interface RecurringResponse {
  status: "success";
  data: { item: Recurring };
}

export interface PayResponse {
  status: "success";
  data: { item: Recurring; balance: number };
}

export interface RecurringHistory {
  prices: PriceChange[];
  payments: {
    _id: string;
    name: string;
    amount: number;
    currency: Currency;
    date: string;
  }[];
}

export interface RecurringPayload {
  kind?: RecurringKind;
  name?: string;
  amount?: number;
  currency?: Currency;
  cycle?: Cycle;
  /** YYYY-MM-DD */
  nextDue?: string;
  /** YYYY-MM-DD, or null to remove the trial. */
  trialEndsAt?: string | null;
  category?: string;
  theme?: string;
  reminderDays?: number[];
  note?: string;
  status?: "active" | "paused";
}
