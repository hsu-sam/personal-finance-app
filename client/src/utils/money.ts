export const CURRENCIES = ["USD", "EUR", "NGN", "XOF"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CURRENCY_OPTIONS: {
  value: Currency;
  label: string;
  shortLabel: string;
}[] = [
  { value: "USD", label: "US dollar ($)", shortLabel: "$ USD" },
  { value: "EUR", label: "Euro (€)", shortLabel: "€ EUR" },
  { value: "NGN", label: "Nigerian naira (₦)", shortLabel: "₦ NGN" },
  { value: "XOF", label: "West African CFA franc (F CFA)", shortLabel: "CFA" },
];

/** CFA francs have no cents in use. */
export const isWholeOnly = (currency: Currency): boolean => currency === "XOF";

const formatters = new Map<string, Intl.NumberFormat>();

const format = (
  amount: number,
  currency: Currency,
  options: Intl.NumberFormatOptions = {},
): string => {
  const key = `${currency}${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      // "₦" rather than "NGN"
      currencyDisplay: "narrowSymbol",
      ...options,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(amount);
};

/** "$1,234.50", "₦1,234.50", "F CFA 1,235" */
export const formatCurrency = (amount = 0, currency: Currency): string =>
  format(amount, currency);

/** "+$75.50" for money in, "-$55.50" for money out. */
export const formatSignedCurrency = (
  amount: number,
  currency: Currency,
): string => format(amount, currency, { signDisplay: "always" });

/** Like formatCurrency, but leaves out ".00". */
export const formatShortCurrency = (
  amount: number,
  currency: Currency,
): string =>
  format(amount, currency, { trailingZeroDisplay: "stripIfInteger" });
