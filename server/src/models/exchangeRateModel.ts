import mongoose from "mongoose";
import { CURRENCIES, type Currency } from "../utils/currency.js";

/** Units of each currency that one US dollar buys. */
export type Rates = Record<Currency, number>;

export const LATEST_RATES_ID = "latest";

/** A single document holding the last rates fetched, kept for outages. */
export interface IExchangeRate {
  _id: string;
  rates: Rates;
  /** When the provider publishes its next rates. */
  nextUpdateAt: Date;
}

const exchangeRateSchema = new mongoose.Schema<IExchangeRate>({
  _id: { type: String, required: true },
  rates: Object.fromEntries(
    CURRENCIES.map((currency) => [currency, { type: Number, required: true }]),
  ),
  nextUpdateAt: { type: Date, required: true },
});

const ExchangeRate = mongoose.model<IExchangeRate>(
  "ExchangeRate",
  exchangeRateSchema,
);

export default ExchangeRate;
