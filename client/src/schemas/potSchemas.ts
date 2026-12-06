import { z } from "zod";

export const potSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Pot name is required")
    .max(30, "Pot name must be at most 30 characters"),
  target: z.number().min(0.01, "Target must be greater than zero"),
  theme: z.string().min(1, "Please select a theme"),
});

export type PotFormData = z.infer<typeof potSchema>;
