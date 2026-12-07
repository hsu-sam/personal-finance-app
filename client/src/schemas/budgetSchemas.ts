import { z } from "zod";

export const budgetSchema = z.object({
  category: z.string().min(1, "Please select a category"),
  maximum: z.number().min(0.01, "Maximum Spend must be greater than zero"),
  theme: z.string().min(1, "Please select a theme"),
});

export type BudgetFormData = z.infer<typeof budgetSchema>;
