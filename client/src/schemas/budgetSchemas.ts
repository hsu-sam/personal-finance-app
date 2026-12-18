import { z } from "zod";
import { checkWholeAmount, currencySchema } from "./moneySchemas";

export const budgetSchema = z
  .object({
    category: z.string().min(1, "Please select a category"),
    maximum: z.number().min(0.01, "Maximum Spend must be greater than zero"),
    currency: currencySchema,
    theme: z.string().min(1, "Please select a theme"),
  })
  .superRefine(checkWholeAmount("maximum"));

export type BudgetFormData = z.infer<typeof budgetSchema>;
