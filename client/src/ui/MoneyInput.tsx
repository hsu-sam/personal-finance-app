import type { ComponentProps } from "react";
import { CURRENCY_OPTIONS, isWholeOnly, type Currency } from "../utils/money";
import { Dropdown } from "./Dropdown";
import { Input } from "./Input";

type MoneyInputProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "step" | "min" | "inputMode" | "startIcon"
> & {
  currency: Currency;
  /** Leave out when the currency can't change, e.g. for a pot with money in it. */
  onCurrencyChange?: (currency: Currency) => void;
};

const options = CURRENCY_OPTIONS.map(({ value, shortLabel }) => ({
  value,
  label: shortLabel,
}));

/** An amount and the currency it is in. */
export function MoneyInput({
  currency,
  onCurrencyChange,
  ...props
}: MoneyInputProps) {
  const step = isWholeOnly(currency) ? "1" : "0.01";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] items-start gap-150">
      <Input
        {...props}
        type="number"
        step={step}
        min={step}
        inputMode={isWholeOnly(currency) ? "numeric" : "decimal"}
      />
      <Dropdown
        label="Currency"
        options={options}
        value={currency}
        onChange={(value) => onCurrencyChange?.(value)}
        disabled={!onCurrencyChange}
      />
    </div>
  );
}
