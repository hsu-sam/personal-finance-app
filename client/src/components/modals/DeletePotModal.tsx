import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";
import { useDeletePot } from "../../hooks/usePots";
import type { Pots } from "../../types/pots";

interface DeletePotModalProps {
  isOpen: boolean;
  onClose: () => void;
  pot: Pots;
}

export default function DeletePotModal({
  isOpen,
  onClose,
  pot,
}: DeletePotModalProps) {
  const { mutate: deletePot, isPending } = useDeletePot();

  const handleDelete = () => {
    deletePot(pot._id, {
      onSuccess: () => {
        toast.success("Pot deleted successfully.");
        onClose();
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Delete ‘${pot.name}’?`}
      description="Are you sure you want to delete this pot? This action cannot be reversed, and all the data inside it will be removed forever."
    >
      <Button
        type="button"
        variant="destroy"
        onClick={handleDelete}
        isLoading={isPending}
        disabled={isPending}
      >
        Yes, Confirm Deletion
      </Button>
      <Button
        type="button"
        variant="tertiary"
        showDefaultEndIcon={false}
        onClick={onClose}
        disabled={isPending}
      >
        No, Go Back
      </Button>
    </Modal>
  );
}
