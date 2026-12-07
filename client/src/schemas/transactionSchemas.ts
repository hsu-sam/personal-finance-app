import { z } from "zod";

const todayInBrowser = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

export const transactionSchema = z.object({
  type: z.enum(["expense", "income"]),
  name: z
    .string()
    .trim()
    .min(1, "Please enter who the money went to or came from")
    .max(50, "Name must be at most 50 characters"),
  amount: z
    .number("Please enter an amount")
    .min(0.01, "Amount must be greater than zero"),
  category: z.string().min(1, "Please select a category"),
  date: z
    .string()
    .min(1, "Please pick a date")
    .refine((date) => date <= todayInBrowser(), "Date cannot be in the future"),
  note: z.string().trim().max(100, "Note must be at most 100 characters"),
});

export type TransactionFormData = z.infer<typeof transactionSchema>;

export { todayInBrowser };
