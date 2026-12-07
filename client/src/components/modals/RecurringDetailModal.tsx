import toast from "react-hot-toast";
import {
  useEditRecurring,
  usePayRecurring,
  useRecurringHistory,
} from "../../hooks/useRecurring";
import { getErrorMessage } from "../../services/getErrorMessage";
import type { Recurring } from "../../types/recurring";
import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";
import { formatCurrency, formatSignedCurrency } from "../../utils/money";
import {
  cycleLabel,
  formatDate,
  formatReminderDays,
  STATE_LABELS,
} from "../../utils/recurring";
import Avatar from "../Avatar";
import RecurringStatus from "../RecurringStatus";

interface RecurringDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: Recurring;
  onChanged: (item: Recurring) => void;
  onEdit: () => void;
  onDelete: () => void;
}

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-200 border-b border-grey-100 py-150 last:border-b-0">
    <dt className="text-preset-5 text-grey-500">{label}</dt>
    <dd className="text-right text-preset-4-bold text-grey-900">{value}</dd>
  </div>
);

export default function RecurringDetailModal({
  isOpen,
  onClose,
  item,
  onChanged,
  onEdit,
  onDelete,
}: RecurringDetailModalProps) {
  const isIncome = item.kind === "income";
  const { data: history } = useRecurringHistory(item._id);
  const { mutate: pay, isPending: isPaying } = usePayRecurring();
  const { mutate: edit, isPending: isToggling } = useEditRecurring();
  const isPaused = item.status === "paused";

  const markPaid = () =>
    pay(item._id, {
      onSuccess: ({ item: updated }) => {
        toast.success(
          isIncome
            ? `${item.name} marked received.`
            : `${item.name} marked paid.`,
        );
        onChanged(updated);
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });

  const togglePause = () =>
    edit(
      { id: item._id, body: { status: isPaused ? "active" : "paused" } },
      {
        onSuccess: (updated) => {
          toast.success(
            isPaused ? `${item.name} resumed.` : `${item.name} paused.`,
          );
          onChanged(updated);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={item.name}>
      <div className="flex items-center gap-200">
        <Avatar
          name={item.name}
          avatar={item.avatar}
          color={item.theme}
          className="size-500"
        />
        <div className="flex flex-col gap-50">
          <p className="text-preset-2">{formatCurrency(item.amount)}</p>
          <RecurringStatus item={item} />
        </div>
      </div>

      <dl className="flex flex-col">
        <Row label="Status" value={STATE_LABELS[item.state]} />
        <Row label="Repeats" value={cycleLabel(item.cycle)} />
        <Row
          label={isIncome ? "Next payday" : "Next charge"}
          value={formatDate(item.nextDue)}
        />
        {item.trialEndsAt && (
          <Row label="Trial ends" value={formatDate(item.trialEndsAt)} />
        )}
        <Row
          label="Per month (average)"
          value={formatCurrency(item.monthlyCost)}
        />
        <Row label="Per year" value={formatCurrency(item.annualCost)} />
        <Row
          label={isIncome ? "Last received" : "Last paid"}
          value={item.lastPaidAt ? formatDate(item.lastPaidAt) : "Not yet"}
        />
        <Row label="Reminders" value={formatReminderDays(item.reminderDays)} />
        <Row label="Category" value={item.category} />
        {item.note && <Row label="Note" value={item.note} />}
      </dl>

      {history && history.prices.length > 1 && (
        <section className="flex flex-col gap-100">
          <h3 className="text-preset-4-bold">Price history</h3>
          <ul className="flex flex-col gap-50 text-preset-5 text-grey-500">
            {[...history.prices].reverse().map((price) => (
              <li key={price.from} className="flex justify-between">
                <span>From {formatDate(price.from)}</span>
                <span className="text-grey-900">
                  {formatCurrency(price.amount)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-100">
        <h3 className="text-preset-4-bold">
          {isIncome ? "Recent payments received" : "Recent payments"}
        </h3>
        {history?.payments.length ? (
          <ul className="flex flex-col gap-50 text-preset-5 text-grey-500">
            {history.payments.slice(0, 6).map((payment) => (
              <li key={payment._id} className="flex justify-between">
                <span>{formatDate(payment.date)}</span>
                <span className="text-grey-900">
                  {formatSignedCurrency(payment.amount)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-preset-5 text-grey-500">
            {history ? "None marked yet." : "Loading…"}
          </p>
        )}
      </section>

      <div className="flex flex-col gap-150">
        <Button
          onClick={markPaid}
          isLoading={isPaying}
          disabled={isPaying || isPaused}
          fullWidth
        >
          {isIncome ? "Mark as Received" : "Mark as Paid"}
        </Button>
        <div className="grid grid-cols-2 gap-150">
          <Button variant="secondary" onClick={onEdit}>
            Edit
          </Button>
          <Button
            variant="secondary"
            onClick={togglePause}
            isLoading={isToggling}
            disabled={isToggling}
          >
            {isPaused ? "Resume" : "Pause"}
          </Button>
        </div>
        <Button
          variant="tertiary"
          showDefaultEndIcon={false}
          className="text-red hover:text-red/80"
          onClick={onDelete}
        >
          Delete
        </Button>
      </div>
    </Modal>
  );
}
