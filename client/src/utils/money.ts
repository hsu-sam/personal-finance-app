const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const signedCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  signDisplay: "always",
});

/** "$1,234.50" */
export const formatCurrency = (amount = 0): string => currency.format(amount);

/** "+$75.50" for money in, "-$55.50" for money out. */
export const formatSignedCurrency = (amount: number): string =>
  signedCurrency.format(amount);
