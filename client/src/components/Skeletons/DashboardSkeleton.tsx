import type { ReactNode } from "react";
import { Skeleton } from "./Skeleton";

const TRANSACTION_ROWS = ["w-32", "w-24", "w-36", "w-28", "w-20"];
const POT_ITEMS = ["w-16", "w-20", "w-14", "w-24"];
const RENEWALS = ["w-24", "w-20", "w-28"];

/** Marks a loading region for screen readers; the shapes inside are hidden. */
function Loading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-label={label}>
      {children}
    </div>
  );
}

/** A large amount (text-preset-1), as in the Balance, Income and Expenses cards. */
export function AmountSkeleton({
  label,
  tone = "light",
}: {
  label: string;
  tone?: "light" | "muted" | "dark";
}) {
  return (
    <span role="status" aria-label={label} className="block py-[3px]">
      <Skeleton tone={tone} className="h-8 w-36" />
    </span>
  );
}

/** The pots on the Overview: four names and amounts beside the total. */
export function PotItemsSkeleton() {
  return (
    <Loading label="Loading pots">
      <ul className="grid grid-cols-2 gap-200">
        {POT_ITEMS.map((width) => (
          <li key={width} className="flex gap-200">
            <Skeleton className="min-h-10.75 w-1 rounded-lg" />
            <span className="flex flex-col justify-center gap-100">
              <Skeleton className={`h-4 ${width}`} />
              <Skeleton className="h-5 w-16" />
            </span>
          </li>
        ))}
      </ul>
    </Loading>
  );
}

/** The latest five transactions. */
export function LatestTransactionsSkeleton() {
  return (
    <Loading label="Loading transactions">
      <ul className="flex flex-col divide-y divide-grey-100">
        {TRANSACTION_ROWS.map((width) => (
          <li
            key={width}
            className="flex items-center justify-between gap-200 py-250 first:pt-0 last:pb-0"
          >
            <span className="flex items-center gap-200">
              <Skeleton className="size-400 shrink-0 rounded-full" />
              <Skeleton className={`h-5 ${width}`} />
            </span>
            <span className="flex flex-col items-end gap-100">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-4 w-20" />
            </span>
          </li>
        ))}
      </ul>
    </Loading>
  );
}

/**
 * The Recurring Bills panel: monthly estimate, the Paid / Upcoming / Due Soon
 * rows (their labels are fixed, so only the amounts are placeholders) and the
 * next renewals.
 */
export function RecurringPanelSkeleton({ labels }: { labels: string[] }) {
  return (
    <Loading label="Loading recurring bills">
      <div className="flex flex-col gap-250">
        <Skeleton className="h-5 w-40" />
        <ul className="flex flex-col gap-150">
          {labels.map((label) => (
            <li
              key={label}
              className="flex items-center justify-between rounded-lg bg-beige-100 px-200 py-250"
            >
              <span className="flex items-center gap-200">
                <Skeleton tone="muted" className="min-h-5 w-1 rounded-lg" />
                <span className="text-preset-4 text-grey-500">{label}</span>
              </span>
              <Skeleton tone="muted" className="h-5 w-16" />
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-150">
          <Skeleton className="h-5 w-28" />
          {RENEWALS.map((width) => (
            <div
              key={width}
              className="flex items-center justify-between gap-200"
            >
              <span className="flex items-center gap-150">
                <Skeleton className="size-300 shrink-0 rounded-full" />
                <span className="flex flex-col gap-50">
                  <Skeleton className={`h-4.5 ${width}`} />
                  <Skeleton className="h-4 w-20" />
                </span>
              </span>
              <Skeleton className="h-5 w-14" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}
