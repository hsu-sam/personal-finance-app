import { Icon } from "@iconify/react";
import clsx from "clsx";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Names the navigation landmark, e.g. "Transactions pages". */
  label: string;
}

type PageItem = number | "gap-start" | "gap-end";

/** Every page when there are few; otherwise the ends and the current page's neighbours. */
const pageItems = (page: number, totalPages: number): PageItem[] => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const middle = [page - 1, page, page + 1].filter(
    (n) => n > 1 && n < totalPages,
  );
  return [
    1,
    ...(middle[0] > 2 ? (["gap-start"] as const) : []),
    ...middle,
    ...(middle.at(-1)! < totalPages - 1 ? (["gap-end"] as const) : []),
    totalPages,
  ];
};

const buttonClass = clsx(
  "flex h-500 min-w-500 cursor-pointer items-center justify-center rounded-lg border border-beige-500 px-200",
  "text-preset-4 text-grey-900 transition-colors hover:bg-beige-500 hover:text-white",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-900 focus-visible:ring-offset-2",
  "disabled:pointer-events-none disabled:opacity-40",
);

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  label,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={label}
      className="flex items-center justify-between gap-200"
    >
      <button
        type="button"
        className={clsx(buttonClass, "gap-200")}
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
      >
        <Icon icon="local:caret-left" aria-hidden="true" />
        <span className="sr-only md:not-sr-only">Prev</span>
      </button>

      <ul className="flex items-center gap-100">
        {pageItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <li
              key={item}
              // On phones only the ends and the current page stay visible.
              className={clsx(
                item !== page &&
                  item !== 1 &&
                  item !== totalPages &&
                  "hidden sm:block",
              )}
            >
              <button
                type="button"
                className={clsx(
                  buttonClass,
                  item === page && "border-grey-900 bg-grey-900 text-white",
                )}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="px-50 text-grey-500">
              …
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        className={clsx(buttonClass, "gap-200")}
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
      >
        <span className="sr-only md:not-sr-only">Next</span>
        <Icon icon="local:caret-right" aria-hidden="true" />
      </button>
    </nav>
  );
}
