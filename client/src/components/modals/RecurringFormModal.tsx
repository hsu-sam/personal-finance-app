import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { useState } from "react";
import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
  type FieldPath,
} from "react-hook-form";
import toast from "react-hot-toast";
import { useCreateRecurring, useEditRecurring } from "../../hooks/useRecurring";
import {
  recurringSchema,
  type RecurringFormData,
} from "../../schemas/recurringSchemas";
import { getErrorMessage } from "../../services/getErrorMessage";
import {
  CYCLES,
  type Recurring,
  type RecurringKind,
  type RecurringPayload,
} from "../../types/recurring";
import { Button } from "../../ui/Button";
import { Dropdown } from "../../ui/Dropdown";
import { Input } from "../../ui/Input";
import Modal from "../../ui/Modal";
import { useUserCurrency } from "../../hooks/useCurrency";
import { MoneyInput } from "../../ui/MoneyInput";
import { SUBSCRIPTION_TEMPLATES } from "../../utils/subscriptionTemplates";
import type { Currency } from "../../utils/money";
import { THEMES } from "../../utils/theme";
import { TRANSACTION_CATEGORIES } from "../../utils/transactionCategory";

interface RecurringFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  kind: RecurringKind;
  /** Edit this item; leave out to add a new one. */
  item?: Recurring;
  onSaved?: (item: Recurring) => void;
}

const REMINDER_CHOICES = [
  { value: 7, label: "7 days" },
  { value: 3, label: "3 days" },
  { value: 1, label: "1 day" },
  { value: 0, label: "On the day" },
];

const categoryOptions = TRANSACTION_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));
const cycleOptions = CYCLES.map(({ value, label }) => ({ value, label }));
const themeOptions = [
  { value: "", label: "Automatic" },
  ...Object.entries(THEMES).map(([label, color]) => ({
    value: color,
    label,
    color,
  })),
];

const day = (iso?: string) => iso?.slice(0, 10) ?? "";

type Step = { title: string; fields: FieldPath<RecurringFormData>[] };

const STEPS: Step[] = [
  { title: "What it is", fields: ["name", "amount", "currency", "cycle"] },
  {
    title: "When",
    fields: ["hasTrial", "nextDue", "trialEndsAt", "reminderDays"],
  },
  { title: "Details", fields: ["category", "theme", "note"] },
];
const LAST_STEP = STEPS.length - 1;

function StepIndicator({
  step,
  canOpen,
  onOpen,
}: {
  step: number;
  canOpen: (index: number) => boolean;
  onOpen: (index: number) => void;
}) {
  return (
    <nav aria-label="Form steps">
      <ol className="grid grid-cols-3 gap-100">
        {STEPS.map(({ title }, index) => {
          const isCurrent = index === step;
          const isDone = index < step;
          return (
            <li key={title}>
              <button
                type="button"
                disabled={!canOpen(index) || isCurrent}
                onClick={() => onOpen(index)}
                aria-current={isCurrent ? "step" : undefined}
                className={clsx(
                  "flex w-full flex-col gap-100 rounded-sm text-left",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-900 focus-visible:ring-offset-2",
                  "enabled:cursor-pointer disabled:cursor-default",
                )}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    "h-1 rounded-full transition-colors",
                    isCurrent || isDone ? "bg-grey-900" : "bg-beige-100",
                  )}
                />
                <span
                  className={clsx(
                    "text-preset-5",
                    isCurrent
                      ? "text-preset-5-bold text-grey-900"
                      : "text-grey-500",
                  )}
                >
                  <span className="sr-only">
                    {`Step ${index + 1}${isDone ? ", done" : ""}: `}
                  </span>
                  {title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const toFormValues = (
  currency: Currency,
  kind: RecurringKind,
  item?: Recurring,
): RecurringFormData => ({
  name: item?.name ?? "",
  amount: item?.amount ?? Number.NaN,
  currency: item?.currency ?? currency,
  cycle: item?.cycle ?? "monthly",
  hasTrial: Boolean(item?.trialEndsAt),
  nextDue: day(item?.nextDue),
  trialEndsAt: day(item?.trialEndsAt),
  category: item?.category ?? (kind === "income" ? "General" : "Bills"),
  theme: item?.theme ?? "",
  reminderDays: item?.reminderDays ?? (kind === "income" ? [] : [7, 3, 1]),
  note: item?.note ?? "",
});

export default function RecurringFormModal({
  isOpen,
  onClose,
  kind,
  item,
  onSaved,
}: RecurringFormModalProps) {
  const currency = useUserCurrency();
  const isEditing = Boolean(item);
  const noun = kind === "income" ? "Income" : "Subscription";
  const { mutate: create, isPending: isCreating } = useCreateRecurring();
  const { mutate: edit, isPending: isSaving } = useEditRecurring();
  const isPending = isCreating || isSaving;

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    setFocus,
    trigger,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<RecurringFormData>({
    resolver: zodResolver(recurringSchema),
    defaultValues: toFormValues(currency, kind, item),
  });
  const hasTrial = useWatch({ control, name: "hasTrial" });
  const [step, setStep] = useState(0);
  const isLastStep = step === LAST_STEP;

  // Adding goes forward one checked step at a time; editing can jump anywhere.
  const canOpen = (index: number) => isEditing || index < step;

  const goNext = async () => {
    if (await trigger(STEPS[step].fields)) setStep(step + 1);
  };

  const backButton = step > 0 && (
    <Button
      type="button"
      variant="secondary"
      className="flex-1"
      onClick={() => setStep(step - 1)}
    >
      Back
    </Button>
  );

  const close = () => {
    setStep(0);
    onClose();
  };

  const toPayload = (data: RecurringFormData): RecurringPayload => {
    const base: RecurringPayload = {
      name: data.name,
      amount: data.amount,
      currency: data.currency,
      cycle: data.cycle,
      category: data.category,
      reminderDays: data.reminderDays,
      note: data.note,
      ...(data.theme && { theme: data.theme }),
    };
    if (!item) {
      return {
        ...base,
        kind,
        ...(data.hasTrial
          ? { trialEndsAt: data.trialEndsAt }
          : { nextDue: data.nextDue }),
      };
    }
    // A new due date restarts the cycle, so it's only sent when changed.
    return {
      ...base,
      ...(dirtyFields.nextDue && data.nextDue && { nextDue: data.nextDue }),
      ...(data.hasTrial
        ? dirtyFields.trialEndsAt && { trialEndsAt: data.trialEndsAt }
        : item.trialEndsAt && { trialEndsAt: null }),
    };
  };

  const callbacks = {
    onSuccess: (saved: Recurring) => {
      toast.success(isEditing ? `${noun} updated.` : `${noun} added.`);
      reset(toFormValues(currency, kind));
      onSaved?.(saved);
      close();
    },
    onError: (error: Error) => toast.error(getErrorMessage(error)),
  };

  const onSubmit = (data: RecurringFormData) => {
    const body = toPayload(data);
    if (item) edit({ id: item._id, body }, callbacks);
    else create(body, callbacks);
  };

  // Show the first step holding an error, as its fields may be hidden.
  const onInvalid = (formErrors: FieldErrors<RecurringFormData>) => {
    const index = STEPS.findIndex(({ fields }) =>
      fields.some((field) => field in formErrors),
    );
    if (index >= 0) setStep(index);
  };

  // Enter moves to the next step; only the last step (or Save) submits.
  const onFormSubmit = (event: React.FormEvent) => {
    if (!isEditing && !isLastStep) {
      event.preventDefault();
      void goNext();
      return;
    }
    void handleSubmit(onSubmit, onInvalid)(event);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={isEditing ? `Edit ${noun}` : `Add ${noun}`}
      description={
        kind === "income"
          ? "Money you receive on a schedule, like a salary. Mark it received when it arrives."
          : "Track something you pay for on a schedule. We'll remind you before each charge."
      }
    >
      <form onSubmit={onFormSubmit} className="flex flex-col gap-250">
        <StepIndicator step={step} canOpen={canOpen} onOpen={setStep} />

        <p className="sr-only" aria-live="polite">
          {`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].title}`}
        </p>

        {step === 0 && (
          <div className="flex flex-col gap-200">
            {kind === "subscription" && !isEditing && (
              <fieldset className="flex flex-col gap-100">
                <legend className="mb-100 text-preset-5-bold text-grey-500">
                  Quick start
                </legend>
                <div className="flex flex-wrap gap-100">
                  {SUBSCRIPTION_TEMPLATES.map((template) => (
                    <button
                      key={template.name}
                      type="button"
                      className={clsx(
                        "cursor-pointer rounded-full border border-beige-500 px-150 py-50 text-preset-5 text-grey-900",
                        "hover:bg-beige-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-900",
                      )}
                      onClick={() => {
                        const opts = {
                          shouldDirty: true,
                          shouldValidate: false,
                        };
                        setValue("name", template.name, opts);
                        setValue("category", template.category, opts);
                        setValue("cycle", template.cycle, opts);
                        setValue("theme", template.theme, opts);
                        setFocus("amount");
                      }}
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <Input
              label="Name"
              placeholder={kind === "income" ? "e.g. Salary" : "e.g. Netflix"}
              {...register("name")}
              error={errors.name?.message}
            />
            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <MoneyInput
                  label="Amount"
                  placeholder="e.g. 15.49"
                  {...register("amount", { valueAsNumber: true })}
                  error={errors.amount?.message}
                  description={
                    isEditing
                      ? "A new price applies from the next charge."
                      : undefined
                  }
                  currency={field.value}
                  onCurrencyChange={field.onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="cycle"
              render={({ field }) => (
                <Dropdown
                  label="Repeats"
                  options={cycleOptions}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-200">
            {kind === "subscription" && (
              <label className="flex cursor-pointer items-center gap-150 text-preset-4 text-grey-900">
                <input
                  type="checkbox"
                  className="size-4 accent-grey-900"
                  {...register("hasTrial")}
                />
                On a free trial
              </label>
            )}
            {hasTrial ? (
              <Input
                label="Trial ends on"
                type="date"
                {...register("trialEndsAt")}
                error={errors.trialEndsAt?.message}
                description="The first charge is on this day."
              />
            ) : (
              <Input
                label={kind === "income" ? "Next payday" : "Next charge"}
                type="date"
                {...register("nextDue")}
                error={errors.nextDue?.message}
                description={
                  isEditing
                    ? "Changing it restarts the schedule from that day."
                    : undefined
                }
              />
            )}

            <Controller
              control={control}
              name="reminderDays"
              render={({ field }) => (
                <fieldset className="flex flex-col gap-100">
                  <legend className="mb-100 text-preset-5-bold text-grey-500">
                    {kind === "income"
                      ? "Remind me before payday"
                      : "Remind me before the charge"}
                  </legend>
                  <div className="flex flex-wrap gap-100">
                    {REMINDER_CHOICES.map((choice) => {
                      const checked = field.value.includes(choice.value);
                      return (
                        <label
                          key={choice.value}
                          className={clsx(
                            "cursor-pointer rounded-full border px-150 py-50 text-preset-5 transition-colors",
                            "has-focus-visible:ring-2 has-focus-visible:ring-grey-900",
                            checked
                              ? "border-grey-900 bg-grey-900 text-white"
                              : "border-beige-500 text-grey-900 hover:bg-beige-100",
                          )}
                        >
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={checked}
                            onChange={() =>
                              field.onChange(
                                checked
                                  ? field.value.filter(
                                      (d) => d !== choice.value,
                                    )
                                  : [...field.value, choice.value],
                              )
                            }
                          />
                          {choice.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
            />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-200">
            <div className="grid grid-cols-2 gap-200">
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
              <Controller
                control={control}
                name="theme"
                render={({ field }) => (
                  <Dropdown
                    label="Colour"
                    options={themeOptions}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            <Input
              label="Note (optional)"
              placeholder="e.g. Family plan, shared with Ada"
              {...register("note")}
              error={errors.note?.message}
            />
          </div>
        )}

        {isEditing ? (
          <div className="flex flex-col gap-150">
            {(step > 0 || !isLastStep) && (
              <div className="flex gap-150">
                {backButton}
                {!isLastStep && (
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={goNext}
                  >
                    Next
                  </Button>
                )}
              </div>
            )}
            <Button
              type="submit"
              className="w-full"
              isLoading={isPending}
              disabled={isPending || !isDirty}
            >
              Save Changes
            </Button>
          </div>
        ) : (
          <div className="flex gap-150">
            {backButton}
            <Button
              type="submit"
              className="flex-1"
              isLoading={isLastStep && isPending}
              disabled={isPending}
            >
              {isLastStep ? `Add ${noun}` : "Next"}
            </Button>
          </div>
        )}
      </form>
    </Modal>
  );
}
