import mongoose, { Schema } from "mongoose";
import { currencyField } from "../utils/currency.js";

export const TRANSACTION_CATEGORIES = [
  "Entertainment",
  "Bills",
  "Groceries",
  "Dining Out",
  "Transportation",
  "Personal Care",
  "Education",
  "Lifestyle",
  "Shopping",
  "General",
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Transaction must belong to a user"],
    },
    name: {
      type: String,
      trim: true,
      maxLength: [50, "Name must be at most 50 characters"],
      required: [true, "Recipient or sender name is required"],
    },
    avatar: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: TRANSACTION_CATEGORIES,
        message: "{VALUE} is not a valid category",
      },
      default: "General",
    },
    date: {
      type: Date,
      default: Date.now,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      validate: {
        validator: (value: number) => value !== 0,
        message: "Amount cannot be zero",
      },
    },
    currency: currencyField,
    recurring: {
      type: Boolean,
      default: false,
    },
    // The subscription or income source this payment was marked for.
    recurringItem: {
      type: Schema.Types.ObjectId,
      ref: "Recurring",
    },
    note: {
      type: String,
      trim: true,
      maxLength: [100, "Note must be at most 100 characters"],
    },
    // Balance adjustments count toward the balance but not income, spending or
    // budgets.
    excludeFromStats: {
      type: Boolean,
      default: false,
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

transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, recurring: 1, date: -1 });
transactionSchema.index({ user: 1, category: 1, date: -1 });
transactionSchema.index({ recurringItem: 1, date: -1 });

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;
