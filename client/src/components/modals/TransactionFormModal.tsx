import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  useCreateTransaction,
  useEditTransaction,
} from "../../hooks/useTransactions";
import {
  todayInBrowser,
  transactionSchema,
  type TransactionFormData,
} from "../../schemas/transactionSchemas";
import { getErrorMessage } from "../../services/getErrorMessage";
import type { Transaction, TransactionPayload } from "../../types/transaction";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { Input } from "../../ui/Input";
import Modal from "../../ui/Modal";
import { useUserCurrency } from "../../hooks/useCurrency";
import { MoneyInput } from "../../ui/MoneyInput";
import type { Currency } from "../../utils/money";
import { TRANSACTION_CATEGORIES } from "../../utils/transactionCategory";

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Edit this transaction; leave out to add a new one. */
  transaction?: Transaction;
}

const categoryOptions = TRANSACTION_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const TYPES = [
  { value: "expense", label: "Money out" },
  { value: "income", label: "Money in" },
] as const;

const toFormValues = (
  currency: Currency,
  transaction?: Transaction,
): TransactionFormData =>
  transaction
    ? {
        type: transaction.amount < 0 ? "expense" : "income",
        name: transaction.name,
        amount: Math.abs(transaction.amount),
        currency: transaction.currency,
        category: transaction.category,
        date: transaction.date.slice(0, 10),
        note: transaction.note ?? "",
      }
    : {
        type: "expense",
        name: "",
        amount: Number.NaN,
        currency,
        category: "General",
        date: todayInBrowser(),
        note: "",
      };

const toPayload = ({
  type,
  amount,
  note,
  ...rest
}: TransactionFormData): TransactionPayload => ({
  ...rest,
  amount: type === "expense" ? -amount : amount,
  note,
});

export default function TransactionFormModal({
  isOpen,
  onClose,
  transaction,
}: TransactionFormModalProps) {
  const currency = useUserCurrency();
  const isEditing = Boolean(transaction);
  const { mutate: create, isPending: isCreating } = useCreateTransaction();
  const { mutate: edit, isPending: isEditingPending } = useEditTransaction();
  const isPending = isCreating || isEditingPending;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: toFormValues(currency, transaction),
  });

  const callbacks = {
    onSuccess: () => {
      toast.success(isEditing ? "Transaction updated." : "Transaction added.");
      reset(toFormValues(currency));
      onClose();
    },
    onError: (error: Error) => toast.error(getErrorMessage(error)),
  };

  const onSubmit = (data: TransactionFormData) => {
    const body = toPayload(data);
    if (transaction) edit({ id: transaction._id, body }, callbacks);
    else create(body, callbacks);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Transaction" : "Add Transaction"}
      description={
        isEditing
          ? "Fix the details; your balance updates straight away."
          : "Record money that came in or went out. Your balance updates straight away."
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-200">
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-100">
              <legend className="mb-100 text-preset-5-bold text-grey-500">
                Type
              </legend>
              <div className="grid grid-cols-2 gap-100">
                {TYPES.map((type) => (
                  <label
                    key={type.value}
                    className={clsx(
                      "flex cursor-pointer items-center justify-center rounded-lg border p-150 text-preset-4-bold transition-colors",
                      "has-focus-visible:ring-2 has-focus-visible:ring-grey-900 has-focus-visible:ring-offset-2",
                      field.value === type.value
                        ? "border-grey-900 bg-grey-900 text-white"
                        : "border-beige-500 text-grey-900 hover:bg-beige-100",
                    )}
                  >
                    <input
                      type="radio"
                      name={field.name}
                      value={type.value}
                      checked={field.value === type.value}
                      onChange={() => field.onChange(type.value)}
                      className="sr-only"
                    />
                    {type.label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        />
        <Input
          label="Name"
          placeholder="e.g. Savory Bites Bistro"
          {...register("name")}
          error={errors.name?.message}
        />
        <Controller
          control={control}
          name="currency"
          render={({ field }) => (
            <MoneyInput
              label="Amount"
              placeholder="e.g. 55.50"
              {...register("amount", { valueAsNumber: true })}
              error={errors.amount?.message}
              currency={field.value}
              onCurrencyChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <Dropdown
              label="Category"
              options={categoryOptions}
              value={field.value}
              onChange={field.onChange}
              error={errors.category?.message}
            />
          )}
        />
        <Input
          label="Date"
          type="date"
          max={todayInBrowser()}
          {...register("date")}
          error={errors.date?.message}
        />
        <Input
          label="Note (optional)"
          placeholder="e.g. Team lunch"
          {...register("note")}
          error={errors.note?.message}
        />
        <Button
          type="submit"
          className="w-full"
          isLoading={isPending}
          disabled={isPending || (isEditing && !isDirty)}
        >
          {isEditing ? "Save Changes" : "Add Transaction"}
        </Button>
      </form>
    </Modal>
  );
}
