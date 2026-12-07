import { useState } from "react";
import RecurringBills from "../components/RecurringBills";
import RecurringFormModal from "../components/modals/RecurringFormModal";
import { Button } from "../ui/Button";

export default function RecurringBillsView() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-400">
      <header className="flex items-center justify-between gap-200">
        <h1 className="text-preset-1">Recurring Bills</h1>
        <Button onClick={() => setIsModalOpen(true)}>+ Add Subscription</Button>
      </header>

      <RecurringBills />

      <RecurringFormModal
        isOpen={isModalOpen}
        kind="subscription"
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
