import Modal from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddBudgetModal({
  isOpen,
  onClose,
}: AddBudgetModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Budget"
      description="Choose a category to set a spending budget. These categories can help you monitor spending."
    >
      <Input label="Budget Category" />
      <Input label="Maximum Spend" />
      <Input label="Theme" />
      <Button>Add Budget</Button>
    </Modal>
  );
}
