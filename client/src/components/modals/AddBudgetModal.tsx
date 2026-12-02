import Modal from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { useState } from "react";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddBudgetModal({
  isOpen,
  onClose,
}: AddBudgetModalProps) {
  const [selectedAction, setSelectedAction] = useState("green");
  const options = [
    { color: "#277C78", value: "green", label: "Green" },
    { color: "#F2CDAC", value: "yellow", label: "Yellow" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Budget"
      description="Choose a category to set a spending budget. These categories can help you monitor spending."
    >
      <Input label="Budget Category" />
      <Input label="Maximum Spend" />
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
