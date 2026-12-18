import ExchangeRate, {
  LATEST_RATES_ID,
  type IExchangeRate,
  type Rates,
} from "../models/exchangeRateModel.js";
import AppError from "../utils/appError.js";
import {
  CURRENCIES,
  CURRENCY_OR_DEFAULT,
  DEFAULT_CURRENCY,
  type Currency,
} from "../utils/currency.js";
import { roundCents } from "../utils/money.js";

const RATES_URL = "https://open.er-api.com/v6/latest/USD";
const FETCH_TIMEOUT_MS = 5000;
// After a failed refresh, keep using what we have for a while.
const RETRY_AFTER_MS = 10 * 60 * 1000;
const MIN_REFRESH_MS = 60 * 60 * 1000;

type Snapshot = Pick<IExchangeRate, "rates" | "nextUpdateAt">;

let latest: Snapshot | null = null;
let retryAt = 0;
let refreshing: Promise<void> | null = null;

/* eslint-disable n/no-unsupported-features/node-builtins --
   available since Node 18, which this code already needs (findLast) */
const fetchRates = async (): Promise<Snapshot> => {
  const response = await fetch(RATES_URL, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  /* eslint-enable n/no-unsupported-features/node-builtins */
  if (!response.ok) throw new Error(`Rate provider sent ${response.status}`);

  const body = (await response.json()) as {
    time_next_update_unix?: number;
    rates?: Partial<Rates>;
  };
  const rates = Object.fromEntries(
    CURRENCIES.map((currency) => {
      const rate = body.rates?.[currency];
      if (!Number.isFinite(rate) || rate! <= 0) {
        throw new Error(`Rate provider sent no valid ${currency} rate`);
      }
      return [currency, rate];
    }),
  ) as Rates;

  return {
    rates,
    nextUpdateAt: new Date(
      Math.max(
        (body.time_next_update_unix ?? 0) * 1000,
        Date.now() + MIN_REFRESH_MS,
      ),
    ),
  };
};

const isFresh = (snapshot: Snapshot | null) =>
  snapshot !== null && snapshot.nextUpdateAt.getTime() > Date.now();

const refresh = async (): Promise<void> => {
  // Another server instance may already have saved newer rates.
  latest =
    (await ExchangeRate.findById(LATEST_RATES_ID).lean<Snapshot>()) ?? latest;
  if (isFresh(latest)) return;

  try {
    latest = await fetchRates();
    await ExchangeRate.updateOne(
      { _id: LATEST_RATES_ID },
      { $set: latest },
      { upsert: true },
    );
  } catch (error) {
    retryAt = Date.now() + RETRY_AFTER_MS;
    console.error("Refreshing exchange rates failed:", error);
  }
};

/**
 * Today's exchange rates, or the last known ones when the provider is down.
 * Null only if none were ever fetched. Call it before opening a Mongo
 * transaction, as it may wait on the network.
 */
export const getRates = async (): Promise<Rates | null> => {
  if (!isFresh(latest) && Date.now() >= retryAt) {
    refreshing ??= refresh().finally(() => {
      refreshing = null;
    });
    await refreshing;
  }
  return latest?.rates ?? null;
};

/** Amounts already in the wanted currency stay exact and need no rates. */
export const convert = (
  amount: number,
  from: Currency,
  to: Currency,
  rates: Rates | null,
): number => {
  if (from === to || amount === 0) return amount;
  if (!rates) {
    throw new AppError(
      "Exchange rates are unavailable right now. Please try again later.",
      503,
    );
  }
  return roundCents((amount / rates[from]) * rates[to]);
};

export type CurrencyAmount = { currency: Currency; amount: number };

/** Adds up amounts in any currencies, as one amount in `to`. */
export const sumIn = (
  amounts: CurrencyAmount[],
  to: Currency,
  rates: Rates | null,
): number =>
  roundCents(
    amounts.reduce(
      (sum, { amount, currency }) => sum + convert(amount, currency, to, rates),
      0,
    ),
  );

/**
 * Aggregation expression for an amount's worth in dollars, so amounts in
 * different currencies sort by value. Without rates, the plain amount.
 */
export const comparableAmount = (rates: Rates | null) =>
  rates
    ? {
        $divide: [
          "$amount",
          {
            $switch: {
              branches: CURRENCIES.map((currency) => ({
                case: { $eq: [CURRENCY_OR_DEFAULT, currency] },
                then: rates[currency],
              })),
              default: rates[DEFAULT_CURRENCY],
            },
          },
        ],
      }
    : "$amount";
