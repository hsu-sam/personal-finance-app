import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";
import { useDeleteBudget } from "../../hooks/useBudget";
import type { Budgets } from "../../types/budget";

interface DeleteBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  budget: Budgets;
}

export default function DeleteBudgetModal({
  isOpen,
  onClose,
  budget,
}: DeleteBudgetModalProps) {
  const { mutate: removeBudget, isPending } = useDeleteBudget();

  const handleDelete = () => {
    removeBudget(budget._id, {
      onSuccess: () => {
        toast.success("Budget deleted successfully.");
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
      title={`Delete ‘${budget.category}’?`}
      description="Are you sure you want to delete this budget? This action cannot be undone. Your transactions will not be deleted."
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
