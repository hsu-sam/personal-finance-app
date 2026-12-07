import type { ClientSession, Types } from "mongoose";
import Pot from "../models/potModels.js";
import Transaction from "../models/transactionModels.js";
import { roundCents } from "../utils/money.js";

type Sum = { total: number };

const sumField = (field: string) => [
  { $group: { _id: null, total: { $sum: field } } },
];

/**
 * Money available to spend: every transaction, minus what sits in pots. It is
 * calculated, never stored, so editing or deleting a transaction can't leave
 * it wrong. Pass `session` to read inside a Mongo transaction.
 */
export const getBalance = async (
  userId: Types.ObjectId,
  session: ClientSession | null = null,
): Promise<number> => {
  const [[transactions], [pots]] = await Promise.all([
    Transaction.aggregate<Sum>([
      { $match: { user: userId } },
      ...sumField("$amount"),
    ]).session(session),
    Pot.aggregate<Sum>([
      { $match: { user: userId } },
      ...sumField("$total"),
    ]).session(session),
  ]);

  return roundCents((transactions?.total ?? 0) - (pots?.total ?? 0));
};
