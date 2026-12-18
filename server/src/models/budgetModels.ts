import mongoose, { Schema, type HydratedDocument, type Types } from "mongoose";
import { currencyField, type Currency } from "../utils/currency.js";
import { THEME_COLORS, type ThemeColor } from "./themes.js";
import {
  TRANSACTION_CATEGORIES,
  type TransactionCategory,
} from "./transactionModels.js";

export interface IBudget {
  user: Types.ObjectId;
  category: TransactionCategory;
  maximum: number;
  currency: Currency;
  theme: ThemeColor;
}

export type BudgetDocument = HydratedDocument<IBudget>;

const budgetSchema = new mongoose.Schema<IBudget>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Budget must belong to a user"],
  },
  category: {
    type: String,
    enum: {
      values: TRANSACTION_CATEGORIES,
      message: "{VALUE} is not a valid category",
    },
    required: [true, "Budget category is required"],
  },
  maximum: {
    type: Number,
    required: [true, "Maximum spend is required"],
    min: [0.01, "Maximum spend must be greater than zero"],
  },
  currency: currencyField,
  theme: {
    type: String,
    enum: {
      values: THEME_COLORS,
      message: "{VALUE} is not a valid theme",
    },
    required: [true, "Theme is required"],
  },
});

// One budget per category, and the design marks a theme "Already used" once a
// budget has it. Pots keep their own themes, so this is per budget only.
budgetSchema.index({ user: 1, category: 1 }, { unique: true });
budgetSchema.index({ user: 1, theme: 1 }, { unique: true });

const Budget = mongoose.model<IBudget>("Budget", budgetSchema);

export default Budget;
