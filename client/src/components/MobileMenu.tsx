import { Icon } from "@iconify/react";
import clsx from "clsx";
import { Link } from "react-router";
import { NAV_ITEMS, type NavItemId } from "./navItems";

interface MobileMenuProps {
  activeItem: NavItemId;
}

// Bottom tab bar for tablet and mobile; the Sidebar takes over from lg up
export default function MobileMenu({ activeItem }: MobileMenuProps) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 rounded-t-lg bg-grey-900 px-200 pt-100 md:px-500 lg:hidden"
    >
      <ul className="flex">
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === activeItem;
          return (
            <li key={item.id} className="flex-1">
              <Link
                to={item.href}
                aria-current={isActive ? "page" : undefined}
                title={item.label}
                className={clsx(
                  "flex flex-col items-center justify-center gap-50 rounded-t-lg border-b-4 pt-100 pb-100 transition-colors",
                  "text-preset-5-bold md:text-preset-4-bold md:pb-150",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
                  isActive
                    ? "border-green bg-beige-100 text-grey-900"
                    : "border-transparent text-grey-300 hover:text-white",
                )}
              >
                <Icon
                  aria-hidden="true"
                  icon={`local:${item.icon}`}
                  className={clsx("size-6 shrink-0", isActive && "text-green")}
                />
                <span className="sr-only md:not-sr-only">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
