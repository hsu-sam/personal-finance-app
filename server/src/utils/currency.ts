export const CURRENCIES = ["USD", "EUR", "NGN", "XOF"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Also what records saved before currencies existed are in. */
export const DEFAULT_CURRENCY: Currency = "USD";

/** The `currency` field shared by every model that stores an amount. */
export const currencyField = {
  type: String,
  enum: {
    values: CURRENCIES,
    message: "{VALUE} is not a supported currency",
  },
  default: DEFAULT_CURRENCY,
};

/** Mongoose defaults don't reach aggregations, so older records need this. */
export const CURRENCY_OR_DEFAULT = {
  $ifNull: ["$currency", DEFAULT_CURRENCY],
};

/** Same as CURRENCY_OR_DEFAULT, for `lean()` results. */
export const withCurrency = <T extends { currency?: Currency | null }>(
  record: T,
): T & { currency: Currency } => ({
  ...record,
  currency: record.currency ?? DEFAULT_CURRENCY,
});

/** "$1,234.50", "₦1,234.50", "F CFA 1,235" */
export const formatMoney = (amount: number, currency: Currency): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  }).format(amount);
