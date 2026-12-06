import { z } from "zod";

export const budgetSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Budget name is required")
    .max(30, "Budget name must be at most 30 characters"),
  maximumSpend: z.number().min(1, "Maximum Spend must be greater than zero"),
  theme: z.string().min(1, "Please select a theme"),
});

export type BudgetFormData = z.infer<typeof budgetSchema>;
