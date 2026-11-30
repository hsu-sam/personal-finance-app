import Modal from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EditPotModal({ isOpen, onClose }: AddBudgetModalProps) {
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
      <Input label="Target" placeholder="e.g. 2000" startIcon="$" />
      <Input label="Theme" />
      <Button>Add Budget</Button>
    </Modal>
  );
}
