import { z } from "zod";
import { CURRENCIES, isWholeOnly, type Currency } from "../utils/money";

export const currencySchema = z.enum(CURRENCIES);

/** For superRefine: reports cents in a currency that has none. */
export const checkWholeAmount =
  <K extends string>(field: K) =>
  (
    data: Record<K, number> & { currency: Currency },
    ctx: z.core.$RefinementCtx,
  ) => {
    if (isWholeOnly(data.currency) && !Number.isInteger(data[field])) {
      ctx.addIssue({
        code: "custom",
        path: [field],
        message: "CFA francs must be a whole number",
      });
    }
  };
