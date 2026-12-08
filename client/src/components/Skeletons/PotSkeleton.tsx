import { Skeleton } from "./Skeleton";

const CARDS = ["w-32", "w-24", "w-36", "w-28"];

/** One pot card: name, total saved, progress bar, target, and the buttons. */
function PotCardSkeleton({ nameWidth }: { nameWidth: string }) {
  return (
    <div className="flex w-full flex-col gap-400 rounded-xl bg-white p-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-200">
          <Skeleton className="size-4 rounded-full" />
          <Skeleton className={`h-6 ${nameWidth}`} />
        </div>
        <Skeleton className="h-1 w-4" />
      </div>

      <div className="flex flex-col gap-200">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="flex flex-col gap-3.25">
          <Skeleton className="h-2 w-full rounded-sm" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-4.5 w-10" />
            <Skeleton className="h-4.5 w-28" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-200">
        <Skeleton className="h-13.25 w-full rounded-lg" />
        <Skeleton className="h-13.25 w-full rounded-lg" />
      </div>
    </div>
  );
}

/** Stands in for the Pots grid while pots load, in the same two-column grid. */
export function PotsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading pots"
      className="grid grid-cols-1 gap-300 xl:grid-cols-2"
    >
      {CARDS.map((width) => (
        <PotCardSkeleton key={width} nameWidth={width} />
      ))}
    </div>
  );
}
