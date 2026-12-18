import Modal from "../../ui/Modal";
import type { Pots } from "../../types/pots";
import { Button } from "../../ui/Button";
import { MoneyInput } from "../../ui/MoneyInput";
import { formatShortCurrency } from "../../utils/money";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  potTransferSchema,
  type PotTransferFormData,
} from "../../schemas/potSchemas";
import { useWithdrawPot } from "../../hooks/usePots";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";

interface WithdrawPotModalProps {
  isOpen: boolean;
  onClose: () => void;
  pot: Pots;
}

export default function WithdrawPotModal({
  isOpen,
  onClose,
  pot,
}: WithdrawPotModalProps) {
  const { mutate: withdrawFromPot, isPending } = useWithdrawPot();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PotTransferFormData>({
    resolver: zodResolver(potTransferSchema),
    defaultValues: {
      amount: 0,
    },
  });

  const onSubmit = (data: PotTransferFormData) => {
    withdrawFromPot(
      { id: pot._id, body: data },
      {
        onSuccess: () => {
          toast.success("Withdraw from pot successfully.");
          reset();
          onClose();
        },
        onError: (error) => {
          toast.error(getErrorMessage(error));
        },
      },
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Withdraw from  ‘${pot.name}’?`}
      description="Withdraw money from your pot and return it to your balance."
    >
      <div className="flex flex-col gap-3.25">
        <div
          className="h-2 w-full overflow-hidden rounded-sm bg-beige-100"
          role="progressbar"
          aria-label={`${pot.name} savings progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(pot.progression, 100)}
        >
          <div
            className="h-full rounded-sm"
            style={{
              width: `${Math.min(pot.progression, 100)}%`,
              backgroundColor: pot.theme,
            }}
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-preset-5-bold">{pot.progression}%</p>
          <p className="text-preset-5">
            Target of {formatShortCurrency(pot.target, pot.currency)}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-200">
        <MoneyInput
          label="Amount"
          placeholder="e.g. 10"
          currency={pot.currency}
          {...register("amount", { valueAsNumber: true })}
          error={errors.amount?.message}
        />

        <Button type="submit" isLoading={isPending} disabled={isPending}>
          Confirm Withdrawal
        </Button>
      </form>
    </Modal>
  );
}
