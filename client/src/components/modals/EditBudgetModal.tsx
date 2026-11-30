import Modal from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EditBudgetModal({
  isOpen,
  onClose,
}: AddBudgetModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Budget"
      description="As your budgets change, feel free to update your spending limits."
    >
      <Input label="Budget Category" />
      <Input label="Maximum Spend" />
      <Input label="Theme" />
      <Button>Add Budget</Button>
    </Modal>
  );
}
