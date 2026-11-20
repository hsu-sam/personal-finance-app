import Sidebar from "../components/Sidebar";
import { useSidebarCollapsed } from "../hooks/useSidebarCollapsed";

export default function AppLayout() {
  const { collapsed, toggle } = useSidebarCollapsed();

  return (
    <div>
      <Sidebar
        activeItem="pots"
        collapsed={collapsed}
        onToggleCollapsed={toggle}
      />
      <div>Pages</div>
    </div>
  );
}
