import { useState } from "react";
import toast from "react-hot-toast";
import { usePayRecurring, useRecurringList } from "../../hooks/useRecurring";
import { getErrorMessage } from "../../services/getErrorMessage";
import type { Recurring } from "../../types/recurring";
import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";
import { formatCurrency } from "../../utils/money";
import Avatar from "../Avatar";
import RecurringStatus from "../RecurringStatus";
import RecurringFormModal from "./RecurringFormModal";

interface ManageIncomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PAGE_SIZE = 50;

/** Income sources such as a salary, with "Mark as Received" for each. */
export default function ManageIncomeModal({
  isOpen,
  onClose,
}: ManageIncomeModalProps) {
  const { data, isPending } = useRecurringList({
    kind: "income",
    search: "",
    sort: "latest",
    filter: "all",
    page: 1,
    limit: PAGE_SIZE,
  });
  const {
    mutate: pay,
    variables: payingId,
    isPending: isPaying,
  } = usePayRecurring();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Recurring | null>(null);

  const markReceived = (item: Recurring) =>
    pay(item._id, {
      onSuccess: () => toast.success(`${item.name} marked received.`),
      onError: (error) => toast.error(getErrorMessage(error)),
    });

  return (
    <>
      <Modal
        isOpen={isOpen && !adding && !editing}
        onClose={onClose}
        title="Income"
        description="Regular money coming in. Mark each payment received when it lands; one-off income goes in Transactions."
      >
        {isPending ? (
          <p className="text-preset-4 text-grey-500">Loading…</p>
        ) : data?.items.length ? (
          <>
            <p className="text-preset-4 text-grey-500">
              Expected per month:{" "}
              <span className="text-preset-4-bold text-grey-900">
                {formatCurrency(
                  data.summary.monthlyEstimate,
                  data.summary.currency,
                )}
              </span>
            </p>
            <ul className="flex flex-col divide-y divide-grey-100">
              {data.items.map((item) => (
                <li key={item._id} className="flex items-center gap-200 py-200">
                  <Avatar
                    name={item.name}
                    avatar={item.avatar}
                    color={item.theme}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-50">
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="cursor-pointer truncate text-left text-preset-4-bold text-grey-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-900"
                      aria-label={`Edit ${item.name}`}
                    >
                      {item.name}
                    </button>
                    <RecurringStatus item={item} />
                  </div>
                  <div className="flex flex-col items-end gap-100">
                    <span className="text-preset-4-bold text-green">
                      +{formatCurrency(item.amount, item.currency)}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => markReceived(item)}
                      isLoading={isPaying && payingId === item._id}
                      disabled={isPaying || item.status === "paused"}
                    >
                      Mark Received
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-preset-4 text-grey-500">
            No income sources yet. Add your salary, a retainer or any other
            regular payment.
          </p>
        )}
        <Button onClick={() => setAdding(true)} fullWidth>
          + Add Income Source
        </Button>
      </Modal>

      {adding && (
        <RecurringFormModal
          isOpen
          kind="income"
          onClose={() => setAdding(false)}
        />
      )}
      {editing && (
        <RecurringFormModal
          key={editing._id}
          isOpen
          kind="income"
          item={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
