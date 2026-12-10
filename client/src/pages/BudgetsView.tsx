import { useState } from "react";
import AddBudgetModal from "../components/modals/AddBudgetModal";
import { Button } from "../ui/Button";
import Budgets from "../components/Budgets";

export default function BudgetsView() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-400">
      <header className="flex items-center justify-between">
        <h1 className="text-preset-1">Budgets</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <span className="md:hidden block">+ Add</span>
          <span className="hidden md:block">+ Add New Budget</span>
        </Button>
      </header>

      <Budgets />

      <AddBudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
