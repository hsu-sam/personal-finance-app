import { Icon } from "@iconify/react";
import clsx from "clsx";
import toast from "react-hot-toast";
import { Link } from "react-router";
import logoLarge from "../assets/images/svgs/logo-large.svg";
import logoSmall from "../assets/images/svgs/logo-small.svg";
import { useLogout } from "../hooks/useAuth";
import { getErrorMessage } from "../services/getErrorMessage";
import { NAV_ITEMS, type NavItemId } from "./navItems";

interface SidebarProps {
  activeItem: NavItemId;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

// Labels fade out fast on collapse, and fade in slightly late on expand
// so they don't show up while the sidebar is still narrow.
const labelClass = (collapsed: boolean) =>
  clsx(
    "whitespace-nowrap transition-opacity ease-out-strong motion-reduce:transition-none",
    collapsed ? "opacity-0 duration-100" : "opacity-100 delay-100 duration-200",
  );

export default function Sidebar({
  activeItem,
  collapsed,
  onToggleCollapsed,
}: SidebarProps) {
  const activeIndex = NAV_ITEMS.findIndex((item) => item.id === activeItem);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  return (
    <aside
      className={clsx(
        "hidden h-screen flex-col overflow-hidden lg:flex rounded-r-xl bg-grey-900 pb-300",
        "transition-[width] duration-250 ease-out-strong motion-reduce:transition-none",
        collapsed ? "w-22" : "w-75",
      )}
    >
      {/* Logo: crossfade instead of swapping src */}
      <div className="relative my-500 h-5.5">
        <img
          src={logoLarge}
          alt="Finance"
          aria-hidden={collapsed}
          className={clsx(
            "absolute left-400 top-0 h-5.5 max-w-none transition-opacity ease-out-strong",
            collapsed
              ? "opacity-0 duration-100"
              : "opacity-100 delay-100 duration-200",
          )}
        />
        <img
          src={logoSmall}
          alt="Finance"
          aria-hidden={!collapsed}
          className={clsx(
            "absolute left-1/2 top-0 h-5.5 -translate-x-1/2 transition-opacity ease-out-strong",
            collapsed
              ? "opacity-100 delay-100 duration-200"
              : "opacity-0 duration-100",
          )}
        />
      </div>

      <nav aria-label="Main" className="mt-300 flex flex-1 flex-col">
        <ul className="relative flex flex-col">
          {/* Sliding active indicator */}
          <span
            aria-hidden="true"
            className={clsx(
              "pointer-events-none absolute left-0 right-300 top-0 rounded-r-xl border-l-4 border-green bg-beige-100",
              "transition-[transform,opacity] duration-250 ease-out-strong motion-reduce:transition-none",
              activeIndex === -1 && "opacity-0",
            )}
            style={{
              height: `calc(100% / ${NAV_ITEMS.length})`,
              transform: `translateY(${Math.max(activeIndex, 0) * 100}%)`,
            }}
          />

          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeItem;
            return (
              <li key={item.id} className="pr-300">
                <Link
                  to={item.href}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={clsx(
                    // transparent border keeps the icon aligned with the indicator's green border
                    "relative z-10 flex items-center gap-200 rounded-r-xl border-l-4 border-transparent py-200 pl-200 text-preset-3",
                    "transition-[color,transform] duration-150 ease-out-strong",
                    "active:scale-[0.97] motion-reduce:transition-none",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
                    isActive
                      ? "text-grey-900"
                      : "text-grey-300 hover:text-white",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    icon={`local:${item.icon}`}
                    className={clsx(
                      "size-6 shrink-0 transition-colors duration-150 ease-out-strong",
                      isActive && "text-green",
                    )}
                  />
                  <span className={labelClass(collapsed)}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() =>
            logout(undefined, {
              onError: (error) => toast.error(getErrorMessage(error)),
            })
          }
          disabled={isLoggingOut}
          title={collapsed ? "Log Out" : undefined}
          className={clsx(
            "mr-300 flex cursor-pointer items-center gap-200 border-l-4 border-transparent py-200 pl-200 text-preset-3 text-grey-300",
            "transition-[color,transform] duration-150 ease-out-strong",
            "hover:text-white active:scale-[0.97] motion-reduce:transition-none",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
            "disabled:cursor-wait disabled:opacity-60",
          )}
        >
          <Icon
            aria-hidden="true"
            icon="local:logout"
            className="size-6 shrink-0"
          />
          <span className={labelClass(collapsed)}>
            {isLoggingOut ? "Logging Out…" : "Log Out"}
          </span>
        </button>
      </nav>

      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand menu" : "Minimize menu"}
        className={clsx(
          "mr-300 flex cursor-pointer items-center gap-200 border-l-4 border-transparent py-200 pl-200 text-preset-3 text-grey-300",
          "transition-[color,transform] duration-150 ease-out-strong",
          "hover:text-white active:scale-[0.97] motion-reduce:transition-none",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
        )}
      >
        {/* Both icons share one 24px slot and swap by state */}
        <span className="relative size-6 shrink-0">
          <Icon
            aria-hidden="true"
            icon="local:minimize-menu"
            className={clsx(
              "absolute inset-0 size-6 transition-[opacity,transform,filter] duration-200 ease-out-strong motion-reduce:transition-none",
              collapsed
                ? "scale-[0.25] opacity-0 blur-xs"
                : "scale-100 opacity-100 blur-0",
            )}
          />
          <Icon
            aria-hidden="true"
            icon="local:maximize-menu"
            className={clsx(
              "absolute inset-0 size-6 transition-[opacity,transform,filter] duration-200 ease-out-strong motion-reduce:transition-none",
              collapsed
                ? "scale-100 opacity-100 blur-0"
                : "scale-[0.25] opacity-0 blur-xs",
            )}
          />
        </span>
        <span className={labelClass(collapsed)}>Minimize Menu</span>
      </button>
    </aside>
  );
}
