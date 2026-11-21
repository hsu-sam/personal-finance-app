import { Button } from "../ui/Button";

export default function BudgetsView() {
  return (
    <div className="flex flex-col gap-400">
      <header className="flex items-center justify-between">
        <h1 className="text-preset-1">Budgets</h1>
        <Button>+ Add New Budget</Button>
      </header>

      <div className="h-screen w-full bg-army-green"></div>
    </div>
  );
}
