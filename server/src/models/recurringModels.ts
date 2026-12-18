import mongoose, { Schema, type HydratedDocument, type Types } from "mongoose";
import { currencyField, type Currency } from "../utils/currency.js";
import { THEME_COLORS, type ThemeColor } from "./themes.js";
import {
  TRANSACTION_CATEGORIES,
  type TransactionCategory,
} from "./transactionModels.js";

export const RECURRING_KINDS = ["subscription", "income"] as const;
export type RecurringKind = (typeof RECURRING_KINDS)[number];

export const CYCLES = ["weekly", "monthly", "quarterly", "yearly"] as const;
export type Cycle = (typeof CYCLES)[number];

export const RECURRING_STATUSES = ["active", "paused"] as const;
export type RecurringStatus = (typeof RECURRING_STATUSES)[number];

export type PriceChange = { amount: number; from: Date };

/**
 * Something paid (a subscription) or received (income) on a cycle. All dates
 * are calendar days stored as UTC midnight.
 */
export interface IRecurring {
  user: Types.ObjectId;
  kind: RecurringKind;
  name: string;
  avatar?: string;
  category: TransactionCategory;
  theme?: ThemeColor;
  cycle: Cycle;
  /** Day the cycle is counted from; renewals keep its day of the month. */
  anchor: Date;
  /** The next charge (or payday) not yet marked as paid. */
  nextDue: Date;
  /** Day the latest payment was marked. */
  lastPaidAt?: Date;
  /** Current price; `prices` keeps every change, oldest first. */
  amount: number;
  /** Applies to `amount` and every entry in `prices`. */
  currency: Currency;
  prices: PriceChange[];
  /** Free trial: nothing is charged before this day. */
  trialEndsAt?: Date;
  status: RecurringStatus;
  /** Days before `nextDue` to send a reminder. */
  reminderDays: number[];
  note?: string;
}

export type RecurringDocument = HydratedDocument<IRecurring>;

const recurringSchema = new mongoose.Schema<IRecurring>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A recurring item must belong to a user"],
    },
    kind: {
      type: String,
      enum: { values: RECURRING_KINDS, message: "{VALUE} is not a valid kind" },
      required: [true, "Kind is required"],
    },
    name: {
      type: String,
      trim: true,
      maxLength: [50, "Name must be at most 50 characters"],
      required: [true, "Name is required"],
    },
    avatar: { type: String, trim: true },
    category: {
      type: String,
      enum: {
        values: TRANSACTION_CATEGORIES,
        message: "{VALUE} is not a valid category",
      },
      default: "General",
    },
    theme: {
      type: String,
      enum: { values: THEME_COLORS, message: "{VALUE} is not a valid theme" },
    },
    cycle: {
      type: String,
      enum: { values: CYCLES, message: "{VALUE} is not a valid cycle" },
      required: [true, "Billing cycle is required"],
    },
    anchor: { type: Date, required: true },
    nextDue: { type: Date, required: [true, "Next due date is required"] },
    lastPaidAt: Date,
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than zero"],
    },
    currency: currencyField,
    prices: {
      type: [
        {
          _id: false,
          amount: { type: Number, required: true },
          from: { type: Date, required: true },
        },
      ],
      default: [],
    },
    trialEndsAt: Date,
    status: {
      type: String,
      enum: {
        values: RECURRING_STATUSES,
        message: "{VALUE} is not a valid status",
      },
      default: "active",
    },
    reminderDays: {
      type: [{ type: Number, min: 0, max: 30 }],
      default: [7, 3, 1],
      validate: {
        validator: (days: number[]) =>
          days.length <= 5 && days.every(Number.isInteger),
        message: "Pick up to 5 reminder days, each a whole number from 0 to 30",
      },
    },
    note: {
      type: String,
      trim: true,
      maxLength: [200, "Note must be at most 200 characters"],
    },
  },
  {
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        delete (ret as { user?: unknown }).user;
        return ret;
      },
    },
  },
);

// "Netflix" and "netflix" are the same subscription.
recurringSchema.index(
  { user: 1, kind: 1, name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);
recurringSchema.index({ user: 1, kind: 1, nextDue: 1 });
recurringSchema.index({ status: 1, nextDue: 1 });

const Recurring = mongoose.model<IRecurring>("Recurring", recurringSchema);

export default Recurring;
