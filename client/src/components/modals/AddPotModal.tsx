import Modal from "../../ui/Modal";
import { useUserCurrency } from "../../hooks/useCurrency";
import { MoneyInput } from "../../ui/MoneyInput";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { potSchema, type PotFormData } from "../../schemas/potSchemas";
import { useCreatePot } from "../../hooks/usePots";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";
import { THEMES } from "../../utils/theme";

interface AddPotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const options = Object.entries(THEMES).map(([label, color]) => ({
  color,
  value: color,
  label,
}));

export default function AddPotModal({ isOpen, onClose }: AddPotModalProps) {
  const currency = useUserCurrency();
  const { mutate: createPot, isPending } = useCreatePot();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<PotFormData>({
    resolver: zodResolver(potSchema),
    defaultValues: {
      currency,
      name: "",
      theme: THEMES.Green,
    },
  });

  const onSubmit = (data: PotFormData) => {
    createPot(data, {
      onSuccess: () => {
        toast.success("Pot created successfully.");
        reset();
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
      title="Add New Pot"
      description="Create a pot to set savings targets. These can help keep you on track as you save for special purchases."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-200">
        <Input
          label="Pot Name"
          placeholder="e.g. Rainy Days"
          description="30 characters left"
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
              onCurrencyChange={field.onChange}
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
          disabled={isPending}
        >
          Add Pot
        </Button>
      </form>
    </Modal>
  );
}
