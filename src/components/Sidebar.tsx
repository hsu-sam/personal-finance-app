import { Icon } from "@iconify/react";
import clsx from "clsx";
import logoLarge from "../assets/images/svgs/logo-large.svg";
import logoSmall from "../assets/images/svgs/logo-small.svg";

const NAV_ITEMS = [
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
] as const;

export type NavItemId = (typeof NAV_ITEMS)[number]["id"];

interface SidebarProps {
  activeItem: NavItemId;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export default function Sidebar({
  activeItem,
  collapsed,
  onToggleCollapsed,
}: SidebarProps) {
  return (
    <aside
      className={clsx(
        "flex h-screen flex-col rounded-r-xl bg-grey-900 pb-300 transition-[width] duration-200",
        collapsed ? "w-22" : "w-75",
      )}
    >
      <div
        className={clsx("py-500", collapsed ? "flex justify-center" : "px-400")}
      >
        <img
          src={collapsed ? logoSmall : logoLarge}
          alt="Finance"
          className="h-5.5"
        />
      </div>

      <nav aria-label="Main" className="mt-300 flex-1">
        <ul className="flex flex-col pr-300">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeItem;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={clsx(
                    "flex items-center gap-200 rounded-r-xl border-l-4 py-200 text-preset-3 transition-colors",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
                    collapsed ? "justify-center pl-0 pr-0" : "px-400",
                    isActive
                      ? "border-green bg-beige-100 text-grey-900"
                      : "border-transparent text-grey-300 hover:text-white",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    icon={`local:${item.icon}`}
                    className={clsx(
                      "size-6 shrink-0",
                      isActive && "text-green",
                    )}
                  />
                  <span className={clsx(collapsed && "sr-only")}>
                    {item.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand menu" : undefined}
        className={clsx(
          "flex cursor-pointer items-center gap-200 py-200 text-preset-3 text-grey-300 transition-colors hover:text-white",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
          collapsed ? "justify-center" : "px-400",
        )}
      >
        <Icon
          aria-hidden="true"
          icon="local:minimize-menu"
          className={clsx(
            "size-6 shrink-0 transition-transform",
            collapsed && "rotate-180",
          )}
        />
        <span className={clsx(collapsed && "sr-only")}>Minimize Menu</span>
      </button>
    </aside>
  );
}
