import clsx from "clsx";
import type { ReactNode } from "react";

export interface Column<T> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  /** Renders the cell as the row's header for screen readers */
  isRowHeader?: boolean;
  /** Applied to the header and body cells: width, responsive visibility */
  className?: string;
}

interface DataTableProps<T> {
  /** Names the table for screen readers; not shown on screen */
  caption: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  emptyMessage?: string;
}

const alignments = { left: "text-left", right: "text-right" };

/**
 * Renders columns and rows only; searching, sorting and paging belong to the
 * caller. Responsive classes use container queries, so wrap it in `@container`.
 * Below `@xl` the column headers are visible to screen readers only.
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  emptyMessage = "Nothing to show.",
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <p className="py-400 text-center text-preset-4 text-grey-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <table className="w-full">
      <caption className="sr-only">{caption}</caption>
      <thead className="@xl:border-b @xl:border-grey-100">
        <tr>
          {columns.map((column) => (
            <th
              key={column.id}
              scope="col"
              className={clsx(
                "text-preset-5 text-grey-500 @xl:px-200 @xl:py-150",
                alignments[column.align ?? "left"],
                column.className,
              )}
            >
              <span className="sr-only @xl:not-sr-only">{column.header}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-grey-100">
        {rows.map((row) => (
          // relative: lets a cell stretch a button over the whole row
          <tr key={getRowKey(row)} className="group relative">
            {columns.map((column) => {
              const Cell = column.isRowHeader ? "th" : "td";

              return (
                <Cell
                  key={column.id}
                  scope={column.isRowHeader ? "row" : undefined}
                  className={clsx(
                    "py-200 font-normal group-first:pt-100 @xl:px-200 @xl:group-first:pt-200",
                    alignments[column.align ?? "left"],
                    column.className,
                  )}
                >
                  {column.cell(row)}
                </Cell>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
