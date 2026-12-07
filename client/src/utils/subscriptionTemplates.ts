import type { Cycle } from "../types/recurring";
import { THEMES } from "./theme";

export interface SubscriptionTemplate {
  name: string;
  category: string;
  cycle: Cycle;
  theme: string;
}

// Prices are left out on purpose: they differ by country and plan.
export const SUBSCRIPTION_TEMPLATES: SubscriptionTemplate[] = [
  {
    name: "Netflix",
    category: "Entertainment",
    cycle: "monthly",
    theme: THEMES.Red,
  },
  {
    name: "Spotify",
    category: "Entertainment",
    cycle: "monthly",
    theme: THEMES.Green,
  },
  {
    name: "YouTube Premium",
    category: "Entertainment",
    cycle: "monthly",
    theme: THEMES.Orange,
  },
  {
    name: "X Premium",
    category: "Lifestyle",
    cycle: "monthly",
    theme: THEMES.Navy,
  },
  { name: "iCloud+", category: "Bills", cycle: "monthly", theme: THEMES.Blue },
  {
    name: "Gym membership",
    category: "Personal Care",
    cycle: "monthly",
    theme: THEMES["Army Green"],
  },
  {
    name: "Mobile data plan",
    category: "Bills",
    cycle: "monthly",
    theme: THEMES.Purple,
  },
];
