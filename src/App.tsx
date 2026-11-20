import MobileMenu from "./components/MobileMenu";
import Sidebar from "./components/Sidebar";
import { useSidebarCollapsed } from "./hooks/useSidebarCollapsed";

function App() {
  const { collapsed, toggle } = useSidebarCollapsed();

  return (
    <div>
      <Sidebar
        activeItem="pots"
        collapsed={collapsed}
        onToggleCollapsed={toggle}
      />
      <MobileMenu activeItem="pots" />
    </div>
  );
}

export default App;
