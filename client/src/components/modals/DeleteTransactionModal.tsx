import toast from "react-hot-toast";
import { useDeleteTransaction } from "../../hooks/useTransactions";
import { getErrorMessage } from "../../services/getErrorMessage";
import type { Transaction } from "../../types/transaction";
import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";
import { formatSignedCurrency } from "../../utils/money";

interface DeleteTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction;
}

export default function DeleteTransactionModal({
  isOpen,
  onClose,
  transaction,
}: DeleteTransactionModalProps) {
  const { mutate: remove, isPending } = useDeleteTransaction();

  const handleDelete = () => {
    remove(transaction._id, {
      onSuccess: () => {
        toast.success("Transaction deleted.");
        onClose();
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Delete ‘${transaction.name}’?`}
      description={`This removes the ${formatSignedCurrency(transaction.amount, transaction.currency)} transaction and updates your balance. This can't be undone.`}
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
