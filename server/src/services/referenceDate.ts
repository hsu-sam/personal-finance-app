import type { Types } from "mongoose";
import Transaction from "../models/transactionModels.js";

/**
 * The app's "today" is the user's latest transaction date, not the clock: the
 * data is frozen at 19 Aug 2024, so the real date would put every bill and
 * budget in an empty month. Null when the user has no transactions.
 */
export const getReferenceDate = async (
  userId: Types.ObjectId,
): Promise<Date | null> => {
  const latest = await Transaction.findOne({ user: userId })
    .sort({ date: -1 })
    .select("date")
    .lean<{ date: Date }>();

  return latest?.date ?? null;
};
