import Modal from "../../ui/Modal";
import { MoneyInput } from "../../ui/MoneyInput";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { THEMES } from "../../utils/theme";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { potSchema, type PotFormData } from "../../schemas/potSchemas";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";
import { useEditPot } from "../../hooks/usePots";
import type { Pots } from "../../types/pots";

interface EditPotModalProps {
  isOpen: boolean;
  onClose: () => void;
  pot: Pots;
}

const options = Object.entries(THEMES).map(([label, color]) => ({
  color,
  value: color,
  label,
}));

export default function EditPotModal({
  isOpen,
  onClose,
  pot,
}: EditPotModalProps) {
  const { mutate: updatePot, isPending } = useEditPot();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<PotFormData>({
    resolver: zodResolver(potSchema),
    defaultValues: {
      currency: pot.currency,
      name: pot.name,
      target: pot.target,
      theme: pot.theme,
    },
  });

  const onSubmit = (data: PotFormData) => {
    updatePot(
      { id: pot._id, body: data },
      {
        onSuccess: () => {
          toast.success("Pot updated successfully.");
          reset(data);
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
      title="Edit Pot"
      description="Update the pot name, target, or theme. The saved amount will stay the same."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-200">
        <Input
          label="Pot Name"
          placeholder="e.g. Rainy Days"
          {...register("name")}
          error={errors.name?.message}
        />
        <Controller
          control={control}
          name="currency"
          render={({ field }) => (
            <MoneyInput
              label="Target"
              placeholder="e.g. 2000"
              {...register("target", { valueAsNumber: true })}
              error={errors.target?.message}
              currency={field.value}
              // Money already saved can't switch currency.
              onCurrencyChange={pot.total === 0 ? field.onChange : undefined}
              description={
                pot.total === 0
                  ? undefined
                  : "Empty the pot to change its currency."
              }
            />
          )}
        />
        <Controller
          control={control}
          name="theme"
          render={({ field }) => (
            <Dropdown
              label="Theme"
              options={options}
              value={field.value}
              onChange={field.onChange}
              error={errors.theme?.message}
            />
          )}
        />
        <Button
          type="submit"
          className="w-full"
          isLoading={isPending}
          disabled={isPending || !isDirty}
        >
          Save Changes
        </Button>
      </form>
    </Modal>
  );
}
