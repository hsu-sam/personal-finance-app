import Modal from "../../ui/Modal";
import { useUserCurrency } from "../../hooks/useCurrency";
import { MoneyInput } from "../../ui/MoneyInput";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { THEMES } from "../../utils/theme";
import { useCreateBudget } from "../../hooks/useBudget";
import { Controller, useForm } from "react-hook-form";
import { budgetSchema } from "../../schemas/budgetSchemas";
import type { BudgetFormData } from "../../schemas/budgetSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";
import { TRANSACTION_CATEGORIES } from "../../utils/transactionCategory";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const options = Object.entries(THEMES).map(([label, color]) => ({
  color,
  value: color,
  label,
}));
const categoryOptions = TRANSACTION_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

export default function AddBudgetModal({
  isOpen,
  onClose,
}: AddBudgetModalProps) {
  const currency = useUserCurrency();
  const { mutate: createBudget, isPending } = useCreateBudget();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      currency,
      category: "",
      maximum: 0,
      theme: THEMES.Green,
    },
  });

  const onSubmit = (data: BudgetFormData) => {
    createBudget(data, {
      onSuccess: () => {
        toast.success("Budget created succesfully.");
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
      title="Add New Budget"
      description="Choose a category to set a spending budget. These categories can help you monitor spending."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-200">
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <Dropdown
              label="Budget Category"
              options={categoryOptions}
              value={field.value}
              onChange={field.onChange}
              placeholder="Select a category"
              error={errors.category?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="currency"
          render={({ field }) => (
            <MoneyInput
              label="Maximum Spend"
              placeholder="e.g. 2000"
              {...register("maximum", { valueAsNumber: true })}
              error={errors.maximum?.message}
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
          Add Budget
        </Button>
      </form>
    </Modal>
  );
}
