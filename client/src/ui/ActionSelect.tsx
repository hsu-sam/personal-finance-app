import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Icon } from "@iconify/react";
import clsx from "clsx";
import type { ReactNode } from "react";

export interface ActionSelectItem {
  label: ReactNode;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
  iconName?: string;
  icon?: ReactNode;
  separatorBefore?: boolean;
  /** Set on every item of a pick-one menu (sort, filter); ticks the chosen one */
  selected?: boolean;
}

interface ActionSelectProps {
  actions: ActionSelectItem[];
  ariaLabel?: string;
  trigger?: ReactNode;
  className?: string;
  menuClassName?: string;
}

export function ActionSelect({
  actions,
  ariaLabel = "Actions",
  trigger,
  className,
  menuClassName,
}: ActionSelectProps) {
  return (
    <Menu>
      <MenuButton
        aria-label={ariaLabel}
        className={clsx(
          "inline-flex size-400 cursor-pointer items-center justify-center rounded-md",
          "text-grey-900 outline-none transition-colors",
          "hover:bg-beige-100 focus-visible:ring-2 focus-visible:ring-grey-900",
          "data-open:bg-beige-100",
          className,
        )}
      >
        {trigger ?? <Icon icon="local:dots-three" aria-hidden="true" />}
      </MenuButton>

      <MenuItems
        transition
        anchor={{ to: "bottom end", gap: 8 }}
        className={clsx(
          "z-50 w-45 rounded-lg border border-grey-100 bg-white p-100",
          "text-preset-4 text-grey-900 shadow-[0_12px_24px_rgba(32,31,36,0.12)] outline-none",
          "origin-top-right transition duration-100 ease-out",
          "data-leave:data-closed:scale-95 data-leave:data-closed:opacity-0",
          menuClassName,
        )}
      >
        {actions.map((action, index) => (
          <div key={index}>
            {action.separatorBefore && (
              <div aria-hidden="true" className="my-50 h-px bg-grey-100" />
            )}
            <MenuItem disabled={action.disabled}>
              <button
                type="button"
                onClick={action.onSelect}
                className={clsx(
                  "flex w-full cursor-pointer items-center gap-150 rounded-md px-150 py-100 text-left",
                  "outline-none data-focus:bg-beige-100",
                  action.destructive ? "text-red" : "text-grey-900",
                  "data-disabled:cursor-not-allowed data-disabled:opacity-50",
                )}
              >
                {action.selected !== undefined && (
                  <Icon
                    icon="local:selected"
                    aria-label={action.selected ? "Selected" : undefined}
                    aria-hidden={!action.selected}
                    className={clsx(
                      "size-4 shrink-0",
                      !action.selected && "invisible",
                    )}
                  />
                )}
                {action.icon ??
                  (action.iconName && (
                    <Icon
                      aria-hidden="true"
                      icon={`local:${action.iconName}`}
                      className="size-4 shrink-0"
                    />
                  ))}
                <span className="flex-1">{action.label}</span>
              </button>
            </MenuItem>
          </div>
        ))}
      </MenuItems>
    </Menu>
  );
}
