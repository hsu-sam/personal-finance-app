import { Outlet, useLocation } from "react-router";
import MobileMenu from "../components/MobileMenu";
import { NAV_ITEMS } from "../components/navItems";
import Sidebar from "../components/Sidebar";
import { useSidebarCollapsed } from "../hooks/useSidebarCollapsed";

export default function AppLayout() {
  const { collapsed, toggle } = useSidebarCollapsed();
  const { pathname } = useLocation();

  // "/" must match exactly, other items match their section (e.g. /pots/123)
  const activeItem = (
    NAV_ITEMS.find(({ href }) =>
      href === "/" ? pathname === "/" : pathname.startsWith(href),
    ) ?? NAV_ITEMS[0]
  ).id;

  return (
    // Column on mobile so the tab bar follows <main> in the flow: the page's
    // 24px bottom padding then sits above the bar instead of under it.
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          activeItem={activeItem}
          collapsed={collapsed}
          onToggleCollapsed={toggle}
        />
      </div>

      <main className="min-w-0 flex-1 px-200 py-300 md:px-500 md:py-500 lg:py-400 lg:px-500">
        <Outlet />
      </main>

      <MobileMenu activeItem={activeItem} />
    </div>
  );
}
