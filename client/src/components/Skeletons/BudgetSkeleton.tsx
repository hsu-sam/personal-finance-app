import clsx from "clsx";
import { Skeleton } from "./Skeleton";

const SUMMARY_ROWS = ["w-24", "w-20", "w-28", "w-16"];
const SPENDING_ROWS = ["w-28", "w-20", "w-32"];

/**
 * The doughnut chart and its category list. `horizontal` matches
 * BudgetSummary's layout on the Overview: chart and list side by side.
 */
export function BudgetChartSkeleton({
  horizontal = false,
}: {
  horizontal?: boolean;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col gap-400",
        horizontal && "md:flex-row md:items-center",
      )}
    >
      {/* A ring with the chart's 72% cutout, and the total in the middle. */}
      <div
        className={clsx(
          "relative mx-auto aspect-square w-full max-w-62",
          horizontal && "md:mx-0 md:max-w-108 md:flex-1",
        )}
      >
        <Skeleton className="size-full rounded-full" />
        <div className="absolute inset-[14%] flex flex-col items-center justify-center gap-100 rounded-full bg-white">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className={clsx("flex flex-col gap-300", horizontal && "md:flex-1")}>
        {!horizontal && <h2 className="text-preset-2">Spending Summary</h2>}
        <div className="flex flex-col">
          {SUMMARY_ROWS.map((width) => (
            <div
              key={width}
              className="flex items-center justify-between gap-200 border-b border-grey-100 py-200 last:border-b-0"
            >
              <div className="flex items-center gap-200">
                <Skeleton className="h-5.5 w-1 rounded-lg" />
                <Skeleton className={`h-5 ${width}`} />
              </div>
              <Skeleton className={horizontal ? "h-5 w-16" : "h-5 w-28"} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** One budget card: header, progress bar, spent and remaining, latest spending. */
function BudgetCardSkeleton() {
  return (
    <div className="flex flex-col gap-250 rounded-xl bg-white p-400">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-200">
          <Skeleton className="size-4 rounded-full" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="h-1 w-4" />
      </div>

      <div className="flex flex-col gap-200">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-400 w-full rounded-sm" />
        <div className="flex items-center justify-between gap-200">
          {["Spent", "Remaining"].map((label) => (
            <div key={label} className="flex w-full gap-200">
              <Skeleton className="min-h-10.75 w-1 rounded-lg" />
              <div className="flex flex-col justify-center gap-100">
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-5 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-250 rounded-xl bg-beige-100 p-250">
        <div className="flex items-center justify-between">
          <Skeleton tone="muted" className="h-6 w-32" />
          <Skeleton tone="muted" className="h-5 w-14" />
        </div>
        <div className="flex flex-col divide-y divide-grey-500/20">
          {SPENDING_ROWS.map((width) => (
            <div
              key={width}
              className="flex items-center justify-between gap-200 py-150 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-200">
                <Skeleton tone="muted" className="size-400 rounded-full" />
                <Skeleton tone="muted" className={`h-4.5 ${width}`} />
              </div>
              <div className="flex flex-col items-end gap-100">
                <Skeleton tone="muted" className="h-4.5 w-14" />
                <Skeleton tone="muted" className="h-4 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Stands in for the Budgets page while budgets load: the spending summary
 * and two budget cards, in the same grid as the real page.
 */
export function BudgetsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading budgets"
      className="grid grid-cols-1 gap-300 xl:grid-cols-[minmax(428px,1fr)_2fr]"
    >
      <section className="flex h-fit flex-1 flex-col gap-400 rounded-xl bg-white p-400 min-w-85.75">
        <BudgetChartSkeleton />
      </section>
      <div className="flex flex-col gap-300">
        <BudgetCardSkeleton />
        <BudgetCardSkeleton />
      </div>
    </div>
  );
}
