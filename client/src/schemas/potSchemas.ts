import { z } from "zod";
import { checkWholeAmount, currencySchema } from "./moneySchemas";

export const potSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Pot name is required")
      .max(30, "Pot name must be at most 30 characters"),
    target: z.number().min(0.01, "Target must be greater than zero"),
    currency: currencySchema,
    theme: z.string().min(1, "Please select a theme"),
  })
  .superRefine(checkWholeAmount("target"));

export const potTransferSchema = z.object({
  amount: z.number().min(0.01, "Amount must be greater than zero"),
});

export type PotFormData = z.infer<typeof potSchema>;
export type PotTransferFormData = z.infer<typeof potTransferSchema>;
