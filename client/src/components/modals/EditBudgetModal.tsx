import Modal from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { useState } from "react";
import { Dropdown } from "../../ui/Dropdown";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EditBudgetModal({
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
      title="Edit Budget"
      description="As your budgets change, feel free to update your spending limits."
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
