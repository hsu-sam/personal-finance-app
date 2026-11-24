import type { Types } from "mongoose";
import Transaction, {
  type TransactionCategory,
} from "../models/transactionModels.js";

const DUE_SOON_DAYS = 5;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

type BillStatus = "paid" | "dueSoon" | "upcoming";

export type RecurringBillSort =
  "latest" | "oldest" | "aToZ" | "zToA" | "highest" | "lowest";

type RecurringTransaction = {
  name: string;
  avatar?: string;
  category: TransactionCategory;
  amount: number;
  date: Date;
};

export type RecurringBill = {
  name: string;
  avatar?: string;
  category: TransactionCategory;
  amount: number;
  dueDay: number;
  status: BillStatus;
};

type BillGroupTotal = {
  count: number;
  total: number;
};

export type RecurringBillsSummary = {
  total: number;
  paid: BillGroupTotal;
  upcoming: BillGroupTotal;
  dueSoon: BillGroupTotal;
};

const toCents = (amount: number): number => Math.round(amount * 100);

const vendorKey = (name: string): string => name.trim().toLowerCase();

const isSameUtcMonth = (a: Date, b: Date): boolean =>
  a.getUTCFullYear() === b.getUTCFullYear() &&
  a.getUTCMonth() === b.getUTCMonth();

const daysUntilDue = (dueDay: number, today: Date): number => {
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const dueDate = Date.UTC(year, month, Math.min(dueDay, daysInMonth));
  const startOfToday = Date.UTC(year, month, today.getUTCDate());

  return (dueDate - startOfToday) / MS_PER_DAY;
};

const billStatus = (
  lastPaid: Date,
  dueDay: number,
  today: Date,
): BillStatus => {
  if (isSameUtcMonth(lastPaid, today)) return "paid";

  const days = daysUntilDue(dueDay, today);
  return days >= 0 && days <= DUE_SOON_DAYS ? "dueSoon" : "upcoming";
};

/**
 * One bill per vendor, taken from that vendor's most recent recurring
 * transaction. `transactions` must be sorted by date, newest first.
 */
export const buildRecurringBills = (
  transactions: RecurringTransaction[],
  today: Date,
): RecurringBill[] => {
  const latestByVendor = new Map<string, RecurringTransaction>();

  for (const transaction of transactions) {
    const key = vendorKey(transaction.name);
    if (!latestByVendor.has(key)) latestByVendor.set(key, transaction);
  }

  return [...latestByVendor.values()].map((transaction) => {
    const dueDay = transaction.date.getUTCDate();

    return {
      name: transaction.name,
      avatar: transaction.avatar,
      category: transaction.category,
      amount: Math.abs(transaction.amount),
      dueDay,
      status: billStatus(transaction.date, dueDay, today),
    };
  });
};

export const summarizeRecurringBills = (
  bills: RecurringBill[],
): RecurringBillsSummary => {
  const totalFor = (selected: RecurringBill[]): BillGroupTotal => ({
    count: selected.length,
    total:
      selected.reduce((cents, bill) => cents + toCents(bill.amount), 0) / 100,
  });

  const paid = bills.filter((bill) => bill.status === "paid");
  const upcoming = bills.filter((bill) => bill.status !== "paid");
  const dueSoon = bills.filter((bill) => bill.status === "dueSoon");

  return {
    total: totalFor(bills).total,
    paid: totalFor(paid),
    upcoming: totalFor(upcoming),
    dueSoon: totalFor(dueSoon),
  };
};

const compareBills = (
  sort: RecurringBillSort,
): ((a: RecurringBill, b: RecurringBill) => number) => {
  switch (sort) {
    case "latest":
      return (a, b) => a.dueDay - b.dueDay;
    case "oldest":
      return (a, b) => b.dueDay - a.dueDay;
    case "aToZ":
      return (a, b) => a.name.localeCompare(b.name);
    case "zToA":
      return (a, b) => b.name.localeCompare(a.name);
    case "highest":
      return (a, b) => b.amount - a.amount;
    case "lowest":
      return (a, b) => a.amount - b.amount;
  }
};

export const searchAndSortRecurringBills = (
  bills: RecurringBill[],
  search: string,
  sort: RecurringBillSort,
): RecurringBill[] => {
  const term = search.trim().toLowerCase();

  return bills
    .filter((bill) => bill.name.toLowerCase().includes(term))
    .sort(compareBills(sort));
};

/**
 * "Today" is the user's latest transaction date, not the clock: the app's data
 * is frozen at 19 Aug 2024, so the real date would mark every bill unpaid.
 */
export const getRecurringBills = async (
  userId: Types.ObjectId,
  search: string,
  sort: RecurringBillSort,
): Promise<{ bills: RecurringBill[]; summary: RecurringBillsSummary }> => {
  const [latest, transactions] = await Promise.all([
    Transaction.findOne({ user: userId })
      .sort({ date: -1 })
      .select("date")
      .lean<{ date: Date }>(),
    Transaction.find({ user: userId, recurring: true })
      .sort({ date: -1 })
      .select("name avatar category amount date")
      .lean<RecurringTransaction[]>(),
  ]);

  if (!latest) {
    return { bills: [], summary: summarizeRecurringBills([]) };
  }

  const bills = buildRecurringBills(transactions, latest.date);

  return {
    bills: searchAndSortRecurringBills(bills, search, sort),
    summary: summarizeRecurringBills(bills),
  };
};
