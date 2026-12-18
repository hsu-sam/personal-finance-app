import type { Currency } from "../utils/money";

export const TRANSACTION_SORTS = [
  { value: "latest", label: "Latest" },
  { value: "oldest", label: "Oldest" },
  { value: "aToZ", label: "A to Z" },
  { value: "zToA", label: "Z to A" },
  { value: "highest", label: "Highest" },
  { value: "lowest", label: "Lowest" },
] as const;

export type TransactionSort = (typeof TRANSACTION_SORTS)[number]["value"];

export interface Transaction {
  _id: string;
  name: string;
  avatar?: string;
  category: string;
  date: string;
  /** Negative for money out, positive for money in. */
  amount: number;
  currency: Currency;
  recurring: boolean;
  note?: string;
  excludeFromStats?: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TransactionQuery {
  search: string;
  sort: TransactionSort;
  category?: string;
  page: number;
}

export interface TransactionsResponse {
  status: "success";
  results: number;
  data: { transactions: Transaction[]; pagination: Pagination };
}

export interface TransactionResponse {
  status: "success";
  data: { transaction: Transaction };
}

export interface TransactionPayload {
  name: string;
  /** Signed: negative for money out. */
  amount: number;
  currency: Currency;
  category: string;
  /** YYYY-MM-DD */
  date: string;
  note?: string;
}
