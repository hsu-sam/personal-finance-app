import { useState } from "react";
import Pots from "../components/Pots";
import { Button } from "../ui/Button";
import AddPotModal from "../components/modals/AddPotModal";

export default function PotsView() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-400">
      <header className="flex items-center justify-between">
        <h1 className="text-preset-1">Pots</h1>
        <Button onClick={() => setIsModalOpen(true)}>+ Add New Pot</Button>
      </header>

      <div className="flex flex-col md:flex-row md:flex-wrap gap-300 ">
        <Pots />
      </div>

      <AddPotModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
