import { Skeleton } from "./Skeleton";

const ROWS = 6;
// Varied widths so the rows read as a list of names, not a grid of bars.
const NAME_WIDTHS = ["w-32", "w-24", "w-40", "w-28", "w-36", "w-20"];

/** Stands in for the Total Bills amount on the dark card. */
export function TotalBillsSkeleton() {
  return (
    <span aria-hidden="true" className="block py-50">
      <Skeleton tone="dark" className="h-8 w-40" />
    </span>
  );
}

/** Stands in for the "This month" rows: Paid, Total Upcoming and Due Soon. */
export function MonthSummarySkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col">
      {["w-20", "w-28", "w-16"].map((width) => (
        <div
          key={width}
          className="flex justify-between border-b border-grey-100 py-200 first:pt-0 last:border-b-0 last:pb-0"
        >
          <Skeleton className={`h-4.5 ${width}`} />
          <Skeleton className="h-4.5 w-20" />
        </div>
      ))}
    </div>
  );
}

/**
 * Stands in for the bills table while the first page loads. Matches its
 * layout, including the Due Date column that only shows from `@xl`, so
 * nothing jumps when the rows arrive. Needs an `@container` parent.
 */
export function RecurringListSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label}>
      <div className="hidden border-b border-grey-100 px-200 py-150 @xl:flex @xl:justify-between">
        <Skeleton className="h-4.5 w-16" />
        <Skeleton className="h-4.5 w-16" />
        <Skeleton className="h-4.5 w-12" />
      </div>
      <ul className="divide-y divide-grey-100">
        {Array.from({ length: ROWS }, (_, index) => (
          <li
            key={index}
            className="flex items-center gap-200 py-200 first:pt-100 @xl:px-200 @xl:first:pt-200"
          >
            <Skeleton className="size-400 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-100 @xl:flex-row @xl:items-center @xl:justify-between">
              <Skeleton className={`h-5 ${NAME_WIDTHS[index]}`} />
              <Skeleton className="h-4 w-24 @xl:mr-[20%]" />
            </div>
            <Skeleton className="h-5 w-16 shrink-0" />
          </li>
        ))}
      </ul>
    </div>
  );
}
