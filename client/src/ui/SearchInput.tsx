import clsx from "clsx";
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Input } from "./Input";

interface SearchInputProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "className" | "size" | "type"
> {
  label?: string;
  description?: string;
  error?: string;
  fullWidth?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      label,
      description,
      error,
      fullWidth = true,
      className,
      wrapperClassName,
      placeholder = "Search...",
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => (
    <Input
      {...props}
      ref={ref}
      type="search"
      label={label}
      description={description}
      error={error}
      placeholder={placeholder}
      aria-label={ariaLabel ?? (label ? undefined : "Search")}
      startIconName="search"
      fullWidth={fullWidth}
      className={clsx("rounded-md", className)}
      wrapperClassName={wrapperClassName}
    />
  ),
);

SearchInput.displayName = "SearchInput";
