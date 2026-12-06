import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";

interface DeletePotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DeletePotModal({
  isOpen,
  onClose,
}: DeletePotModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete ‘Savings’?"
      description="Are you sure you want to delete this pot? This action cannot be reversed, and all the data inside it will be removed forever."
    >
      <Button variant="destroy">Yes, Confirm Deletion</Button>
      <Button variant="tertiary">No, Go Back</Button>
    </Modal>
  );
}
