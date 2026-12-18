import type { ClientSession, Types } from "mongoose";
import type { Rates } from "../models/exchangeRateModel.js";
import Pot from "../models/potModels.js";
import Transaction from "../models/transactionModels.js";
import { CURRENCY_OR_DEFAULT, type Currency } from "../utils/currency.js";
import { roundCents } from "../utils/money.js";
import { sumIn, type CurrencyAmount } from "./rateService.js";

const sumByCurrency = (field: string) => [
  { $group: { _id: CURRENCY_OR_DEFAULT, amount: { $sum: field } } },
  { $project: { _id: 0, currency: "$_id", amount: 1 } },
];

/**
 * Money available to spend, in `currency`: every transaction, minus what sits
 * in pots. It is calculated, never stored, so editing or deleting a
 * transaction can't leave it wrong. Pass `session` to read inside a Mongo
 * transaction.
 */
export const getBalance = async (
  userId: Types.ObjectId,
  currency: Currency,
  rates: Rates | null,
  session: ClientSession | null = null,
): Promise<number> => {
  const [transactions, pots] = await Promise.all([
    Transaction.aggregate<CurrencyAmount>([
      { $match: { user: userId } },
      ...sumByCurrency("$amount"),
    ]).session(session),
    Pot.aggregate<CurrencyAmount>([
      { $match: { user: userId } },
      ...sumByCurrency("$total"),
    ]).session(session),
  ]);

  return roundCents(
    sumIn(transactions, currency, rates) - sumIn(pots, currency, rates),
  );
};
