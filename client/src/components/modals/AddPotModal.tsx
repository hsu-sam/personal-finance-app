import Modal from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { useState } from "react";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddPotModal({ isOpen, onClose }: AddBudgetModalProps) {
  const [selectedAction, setSelectedAction] = useState("green");
  const options = [
    { color: "#277C78", value: "green", label: "Green" },
    { color: "#F2CDAC", value: "yellow", label: "Yellow" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Pot"
      description="Create a pot to set savings targets. These can help keep you on track as you save for special purchases."
    >
      <Input
        label="Pot Name"
        placeholder="e.g. Rainy Days"
        description="30 characters left"
      />
      <Input
        label="Target"
        placeholder="e.g. 2000"
        startIcon="$"
        type="number"
      />
      <Dropdown
        label="Theme"
        options={options}
        value={selectedAction}
        onChange={setSelectedAction}
      />
      <Button>Add Budget</Button>
    </Modal>
  );
}
