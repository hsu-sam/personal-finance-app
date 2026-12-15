import { Button as HeadlessButton } from "@headlessui/react";
import { Icon } from "@iconify/react";
import clsx from "clsx";
import { forwardRef, type ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "tertiary" | "destroy";

type ButtonSize = "sm" | "md";

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  showDefaultEndIcon?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  /** Local icon name (e.g. "pot"); used when startIcon isn't set */
  startIconName?: string;
  /** Local icon name (e.g. "caret-right"); used when endIcon isn't set */
  endIconName?: string;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
}

const variants: Record<ButtonVariant, string> = {
  primary: "bg-grey-900 text-white hover:bg-grey-500",
  secondary:
    "bg-beige-100 text-grey-900 border border-transparent hover:bg-white hover:border-beige-500",
  tertiary: "bg-transparent text-grey-500 hover:text-grey-900",
  destroy: "bg-red text-white hover:bg-red/80",
};

// Filled buttons are bold with padding; tertiary is regular weight, no padding
const sizes: Record<ButtonVariant, Record<ButtonSize, string>> = {
  primary: {
    sm: "p-200 text-preset-5-bold",
    md: "p-200 text-preset-4-bold",
  },
  secondary: {
    sm: "p-200 text-preset-5-bold",
    md: "p-200 text-preset-4-bold",
  },
  destroy: {
    sm: "p-200 text-preset-5-bold",
    md: "p-200 text-preset-4-bold",
  },
  tertiary: {
    sm: "text-preset-5",
    md: "text-preset-4",
  },
};

const CaretRight = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 6 11"
    className="h-2.75 w-1.5 fill-current"
  >
    <path d="M0 0l6 5.5L0 11z" />
  </svg>
);

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      fullWidth = false,
      showDefaultEndIcon = true,
      startIcon: startIconProp,
      endIcon: endIconProp,
      startIconName,
      endIconName,
      className,
      disabled = false,
      type = "button",
      onClick,
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;
    const isTertiary = variant === "tertiary";
    const startIcon =
      startIconProp ??
      (startIconName && (
        <Icon
          aria-hidden="true"
          icon={`local:${startIconName}`}
          className="shrink-0"
        />
      ));
    const endIcon =
      endIconProp ??
      (endIconName && (
        <Icon
          aria-hidden="true"
          icon={`local:${endIconName}`}
          className="shrink-0"
        />
      ));

    return (
      <HeadlessButton
        ref={ref}
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        aria-busy={isLoading}
        className={clsx(
          "inline-flex cursor-pointer items-center justify-center",
          isTertiary ? "gap-150" : "gap-150",
          "rounded-lg transition-colors duration-200",
          "focus:outline-none focus-visible:ring-2",
          "focus-visible:ring-grey-900 focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[variant][size],
          fullWidth && "w-full",
          className,
        )}
      >
        {isLoading ? (
          <>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
            />
            <span>{children}</span>
          </>
        ) : (
          <>
            {startIcon}
            <span>{children}</span>
            {/* Tertiary shows the caret by default, matching the design */}
            {endIcon ||
              (isTertiary && showDefaultEndIcon ? <CaretRight /> : null)}
          </>
        )}
      </HeadlessButton>
    );
  },
);

Button.displayName = "Button";
