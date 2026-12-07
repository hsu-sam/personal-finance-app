import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { Input } from "../../ui/Input";
import Modal from "../../ui/Modal";
import { useEditBudget } from "../../hooks/useBudget";
import { budgetSchema, type BudgetFormData } from "../../schemas/budgetSchemas";
import { getErrorMessage } from "../../services/getErrorMessage";
import type { Budgets } from "../../types/budget";
import { THEMES } from "../../utils/theme";
import { TRANSACTION_CATEGORIES } from "../../utils/transactionCategory";

interface EditBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  budget: Budgets;
}

const categoryOptions = TRANSACTION_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const themeOptions = Object.entries(THEMES).map(([label, color]) => ({
  color,
  value: color,
  label,
}));

export default function EditBudgetModal({
  isOpen,
  onClose,
  budget,
}: EditBudgetModalProps) {
  const { mutate: updateBudget, isPending } = useEditBudget();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category: budget.category,
      maximum: budget.maximum,
      theme: budget.theme,
    },
  });

  const onSubmit = (data: BudgetFormData) => {
    updateBudget(
      { id: budget._id, body: data },
      {
        onSuccess: () => {
          toast.success("Budget updated successfully.");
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
      title="Edit Budget"
      description="As your budgets change, feel free to update your spending limits."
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
        <Input
          label="Maximum Spend"
          type="number"
          placeholder="e.g. 2000"
          startIcon="$"
          {...register("maximum", { valueAsNumber: true })}
          error={errors.maximum?.message}
        />
        <Controller
          control={control}
          name="theme"
          render={({ field }) => (
            <Dropdown
              label="Theme"
              options={themeOptions}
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
