import Dashboard from "../features/Dashboard";

export default function HomeView() {
  return (
    <div className="flex flex-col gap-400">
      <header className="flex items-center justify-between">
        <h1 className="text-preset-1">Overview</h1>
      </header>

      <Dashboard />
    </div>
  );
}
