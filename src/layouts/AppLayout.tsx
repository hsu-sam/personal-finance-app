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
    <div className="flex min-h-screen">
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          activeItem={activeItem}
          collapsed={collapsed}
          onToggleCollapsed={toggle}
        />
      </div>

      {/* Bottom padding keeps content clear of the fixed MobileMenu */}
      <main className="min-w-0 flex-1 px-200 pt-300 pb-24 md:px-500 lg:px-500 lg:pb-500">
        <Outlet />
      </main>

      <MobileMenu activeItem={activeItem} />
    </div>
  );
}
