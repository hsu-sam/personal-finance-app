export const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "nav-overview", href: "/" },
  {
    id: "transactions",
    label: "Transactions",
    icon: "nav-transactions",
    href: "/transactions",
  },
  { id: "budgets", label: "Budgets", icon: "nav-budgets", href: "/budgets" },
  { id: "pots", label: "Pots", icon: "nav-pots", href: "/pots" },
  {
    id: "recurring-bills",
    label: "Recurring bills",
    icon: "nav-recurring-bills",
    href: "/recurring-bills",
  },
  {
    id: "settings",
    label: "Settings",
    icon: "nav-settings",
    href: "/settings",
  },
] as const;

export type NavItemId = (typeof NAV_ITEMS)[number]["id"];
