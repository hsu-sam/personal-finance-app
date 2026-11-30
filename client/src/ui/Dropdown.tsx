import {
  Description,
  Field,
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { Icon } from "@iconify/react";
import clsx from "clsx";
import type { ReactNode } from "react";

export interface DropdownOption<T extends string | number = string> {
  value: T;
  label: string;
  /** Leading content, e.g. a color dot */
  icon?: ReactNode;
  color?: string;
  /** Local icon name (e.g. "pot"); used when icon isn't set */
  iconName?: string;
  /** Disabled options can't be picked */
  disabled?: boolean;
  /** Small text on the right, e.g. "Already used" */
  hint?: string;
}

interface DropdownProps<T extends string | number = string> {
  options: DropdownOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  className?: string;
  wrapperClassName?: string;
}

const CaretDown = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 6"
    className="h-1.5 w-[12px] fill-current transition-transform duration-200 group-data-open:rotate-180"
  >
    <path d="M0 0h12L6 6z" />
  </svg>
);

const renderOptionIcon = (option: DropdownOption<string | number>) =>
  option.icon ??
  (option.color && (
    <span
      aria-hidden="true"
      className="h-200 w-200 shrink-0 rounded-full"
      style={{ backgroundColor: option.color }}
    />
  )) ??
  (option.iconName && (
    <Icon aria-hidden="true" icon={`local:${option.iconName}`} />
  ));

export function Dropdown<T extends string | number = string>({
  options,
  value,
  onChange,
  label,
  description,
  error,
  placeholder = "Select",
  name,
  disabled,
  required,
  fullWidth = false,
  className,
  wrapperClassName,
}: DropdownProps<T>) {
  const hasError = Boolean(error);
  const selected = options.find((option) => option.value === value);

  return (
    <Field
      disabled={disabled}
      className={clsx(
        "flex flex-col gap-100",
        fullWidth && "w-full",
        wrapperClassName,
      )}
    >
      {label && (
        <Label className="text-preset-5-bold text-grey-500 data-disabled:opacity-50">
          {label}
          {required && (
            <span aria-hidden="true" className="ml-50 text-red">
              *
            </span>
          )}
        </Label>
      )}

      <Listbox
        value={value ?? undefined}
        onChange={onChange}
        name={name}
        disabled={disabled}
        invalid={hasError}
      >
        <ListboxButton
          className={clsx(
            "group flex w-full items-center gap-150 rounded-lg border bg-white",
            "px-250 py-150 text-left text-preset-4 outline-none transition-colors",
            "data-disabled:cursor-not-allowed data-disabled:bg-grey-100 data-disabled:opacity-60",
            hasError
              ? "border-red"
              : "border-beige-500 hover:border-grey-100 data-open:border-grey-900 data-focus:border-grey-900",
            className,
          )}
        >
          {selected && renderOptionIcon(selected)}
          <span
            className={clsx(
              "flex-1 truncate",
              selected ? "text-grey-900" : "text-grey-500",
            )}
          >
            {selected ? selected.label : placeholder}
          </span>
          <span className="text-grey-900">
            <CaretDown />
          </span>
        </ListboxButton>

        <ListboxOptions
          transition
          anchor={{ to: "bottom", gap: 4 }}
          className={clsx(
            "z-50 w-(--button-width) rounded-lg bg-white px-250 py-100",
            "[--anchor-max-height:16rem] overflow-auto shadow-lg outline-none",
            "transition duration-100 ease-in data-leave:data-closed:opacity-0",
          )}
        >
          {options.map((option) => (
            <ListboxOption
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className={clsx(
                "flex cursor-pointer items-center gap-150 border-b border-grey-100 py-150 rounded-lg",
                "text-preset-4 text-grey-900 last:border-b-0",
                "data-focus:bg-beige-100 data-selected:font-bold",
                "data-disabled:cursor-not-allowed data-disabled:text-grey-500",
              )}
            >
              <span
                className={clsx(
                  "flex items-center",
                  option.disabled && "opacity-30",
                )}
              >
                {renderOptionIcon(option)}
              </span>
              <span className="flex-1 truncate">{option.label}</span>
              {option.hint && (
                <span className="text-preset-5 text-grey-500">
                  {option.hint}
                </span>
              )}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>

      {error ? (
        <Description
          role="alert"
          className="text-preset-5 flex items-center justify-end gap-50 text-red"
        >
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.8125 0.1875C9 0.1875 11.625 2.8125 11.625 6C11.625 9.21094 9 11.8125 5.8125 11.8125C2.60156 11.8125 0 9.21094 0 6C0 2.8125 2.60156 0.1875 5.8125 0.1875ZM5.8125 2.76562C5.25 2.76562 4.82812 3.21094 4.82812 3.75C4.82812 4.3125 5.25 4.73438 5.8125 4.73438C6.35156 4.73438 6.79688 4.3125 6.79688 3.75C6.79688 3.21094 6.35156 2.76562 5.8125 2.76562ZM7.125 8.71875V8.15625C7.125 8.01562 6.98438 7.875 6.84375 7.875H6.5625V5.53125C6.5625 5.39062 6.42188 5.25 6.28125 5.25H4.78125C4.61719 5.25 4.5 5.39062 4.5 5.53125V6.09375C4.5 6.25781 4.61719 6.375 4.78125 6.375H5.0625V7.875H4.78125C4.61719 7.875 4.5 8.01562 4.5 8.15625V8.71875C4.5 8.88281 4.61719 9 4.78125 9H6.84375C6.98438 9 7.125 8.88281 7.125 8.71875Z"
              fill="currentColor"
            />
          </svg>
          <span>{error}</span>
        </Description>
      ) : description ? (
        <Description className="text-preset-5 text-right text-grey-500">
          {description}
        </Description>
      ) : null}
    </Field>
  );
}
