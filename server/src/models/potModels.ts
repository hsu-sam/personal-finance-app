import mongoose, { Schema } from "mongoose";
import { currencyField } from "../utils/currency.js";
import { THEME_COLORS } from "./themes.js";

const potSchema = new mongoose.Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Pot must belong to a user"],
    },
    name: {
      type: String,
      trim: true,
      maxLength: [30, "Pot name must be at most 30 characters"],
      required: [true, "Pot name is required"],
    },
    target: {
      type: Number,
      required: [true, "Target is required"],
      min: [0.01, "Target must be greater than zero"],
    },
    // Money moved out of the user's balance into the pot. It may exceed the
    // target, but withdrawals can never take it below zero.
    total: {
      type: Number,
      default: 0,
      min: [0, "Pot total cannot be negative"],
    },
    // Applies to both target and total.
    currency: currencyField,
    theme: {
      type: String,
      enum: {
        values: THEME_COLORS,
        message: "{VALUE} is not a valid theme",
      },
      required: [true, "Theme is required"],
    },
  },
  { id: false, toJSON: { versionKey: false, virtuals: true } },
);

potSchema.virtual("progression").get(function () {
  // Stops at 100 once the target is reached; `total` still shows any surplus.
  return Math.min(Number(((this.total / this.target) * 100).toFixed(2)), 100);
});

// The design marks a theme as "Already used" once a pot has it.
potSchema.index({ user: 1, theme: 1 }, { unique: true });
potSchema.index({ user: 1, name: 1 }, { unique: true });

const Pot = mongoose.model("Pot", potSchema);

export default Pot;
