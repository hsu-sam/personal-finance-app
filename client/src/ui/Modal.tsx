import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Description,
} from "@headlessui/react";
import { Icon } from "@iconify/react";
import type { ReactNode } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;

  title?: string;
  description?: string;

  children: ReactNode;
  footer?: ReactNode;

  className?: string;

  hideDefaultClose?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  className = "",
  hideDefaultClose = false,
}: ModalProps) {
  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      {/* Backdrop */}
      <DialogBackdrop className="fixed inset-0 bg-black/60" />

      {/* Modal container */}
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4 ">
        <DialogPanel
          className={`
            relative flex w-full flex-col gap-6
            overflow-y-auto rounded-3xl
            border border-border bg-white p-6
            shadow-xl sm:p-8 max-w-140 
            ${className}
          `}
        >
          {/* Header */}

          {/* Title and description */}
          {(title || description) && (
            <div className="flex flex-col gap-250">
              <div className="flex items-center justify-between">
                {title && (
                  <DialogTitle className="text-preset-1 font-bold leading-h2 text-dark-gray">
                    {title}
                  </DialogTitle>
                )}

                {!hideDefaultClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="
                 transition-colors
                  hover:bg-gray-100
                "
                  >
                    <Icon icon="local:close-modal" className="w-400 h-400" />
                  </button>
                )}
              </div>

              {description && (
                <Description className="text-preset-4 text-grey-500">
                  {description}
                </Description>
              )}
            </div>
          )}

          {/* Main content */}
          <div className="flex flex-col gap-200">{children}</div>

          {/* Footer */}
          {footer && (
            <div className="mt-2 flex w-full items-center justify-center gap-3">
              {footer}
            </div>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
