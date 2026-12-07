import toast from "react-hot-toast";
import { useDeleteRecurring } from "../../hooks/useRecurring";
import { getErrorMessage } from "../../services/getErrorMessage";
import type { Recurring } from "../../types/recurring";
import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";

interface DeleteRecurringModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeleted: () => void;
  item: Recurring;
}

export default function DeleteRecurringModal({
  isOpen,
  onClose,
  onDeleted,
  item,
}: DeleteRecurringModalProps) {
  const { mutate: remove, isPending } = useDeleteRecurring();

  const handleDelete = () => {
    remove(item._id, {
      onSuccess: () => {
        toast.success(`${item.name} deleted.`);
        onDeleted();
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Delete ‘${item.name}’?`}
      description="It stops being tracked and reminders stop. Past payments stay in your transactions. To stop it for a while instead, pause it."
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
