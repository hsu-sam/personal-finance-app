import { z } from "zod";
import { checkWholeAmount, currencySchema } from "./moneySchemas";

export const recurringSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Please enter a name")
      .max(50, "Name must be at most 50 characters"),
    amount: z
      .number("Please enter an amount")
      .min(0.01, "Amount must be greater than zero"),
    currency: currencySchema,
    cycle: z.enum(["weekly", "monthly", "quarterly", "yearly"]),
    hasTrial: z.boolean(),
    nextDue: z.string(),
    trialEndsAt: z.string(),
    category: z.string().min(1, "Please select a category"),
    theme: z.string(),
    reminderDays: z.array(z.number()),
    note: z.string().trim().max(200, "Note must be at most 200 characters"),
  })
  .superRefine(checkWholeAmount("amount"))
  .superRefine((data, ctx) => {
    if (data.hasTrial && !data.trialEndsAt) {
      ctx.addIssue({
        code: "custom",
        path: ["trialEndsAt"],
        message: "Please pick the day the trial ends",
      });
    }
    if (!data.hasTrial && !data.nextDue) {
      ctx.addIssue({
        code: "custom",
        path: ["nextDue"],
        message: "Please pick the next due date",
      });
    }
  });

export type RecurringFormData = z.infer<typeof recurringSchema>;
