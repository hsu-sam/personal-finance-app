import { useState } from "react";
import Transactions from "../components/Transactions";
import TransactionFormModal from "../components/modals/TransactionFormModal";
import { Button } from "../ui/Button";

export default function TransactionView() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-400">
      <header className="flex items-center justify-between">
        <h1 className="text-preset-1">Transactions</h1>
        <Button onClick={() => setIsModalOpen(true)}>+ Add Transaction</Button>
      </header>

      <Transactions />

      <TransactionFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
