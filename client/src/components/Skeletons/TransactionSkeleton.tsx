import { Skeleton } from "./Skeleton";

// The API's default page size, so the pagination doesn't jump when rows load.
const ROWS = 10;
const NAME_WIDTHS = ["w-32", "w-24", "w-40", "w-28", "w-36"];
const CATEGORY_WIDTHS = ["w-20", "w-16", "w-24"];

/**
 * Stands in for the transactions table while the first page loads. It uses
 * the same table and column classes, so the columns line up with the real
 * rows at every width. Needs an `@container` parent.
 */
export function TransactionListSkeleton({
  label = "Loading transactions",
}: {
  label?: string;
}) {
  return (
    <div role="status" aria-label={label}>
      <table aria-hidden="true" className="w-full">
        <thead className="hidden @xl:table-header-group @xl:border-b @xl:border-grey-100">
          <tr>
            {["w-32", "w-16", "w-28", "w-14"].map((width, index) => (
              <th
                key={width}
                className={
                  index === 3 ? "px-200 py-150" : "px-200 py-150 text-left"
                }
              >
                <Skeleton
                  className={`h-4.5 ${width} ${index === 3 ? "ml-auto" : ""}`}
                />
              </th>
            ))}
            <th className="w-500" />
          </tr>
        </thead>
        <tbody className="divide-y divide-grey-100">
          {Array.from({ length: ROWS }, (_, index) => (
            <tr key={index} className="group">
              <td className="py-200 group-first:pt-100 @xl:px-200 @xl:group-first:pt-200">
                <div className="flex items-center gap-200">
                  <Skeleton className="size-400 shrink-0 rounded-full" />
                  <div className="flex flex-col gap-100">
                    <Skeleton
                      className={`h-5 ${NAME_WIDTHS[index % NAME_WIDTHS.length]}`}
                    />
                    <Skeleton
                      className={`h-4 @xl:hidden ${CATEGORY_WIDTHS[index % CATEGORY_WIDTHS.length]}`}
                    />
                  </div>
                </div>
              </td>
              <td className="hidden py-200 group-first:pt-100 @xl:table-cell @xl:px-200 @xl:group-first:pt-200">
                <Skeleton
                  className={`h-4 ${CATEGORY_WIDTHS[index % CATEGORY_WIDTHS.length]}`}
                />
              </td>
              <td className="hidden py-200 group-first:pt-100 @xl:table-cell @xl:px-200 @xl:group-first:pt-200">
                <Skeleton className="h-4 w-24" />
              </td>
              <td className="py-200 group-first:pt-100 @xl:px-200 @xl:group-first:pt-200">
                <div className="flex flex-col items-end gap-100">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-4 w-20 @xl:hidden" />
                </div>
              </td>
              <td className="w-500 py-200 group-first:pt-100 @xl:px-200 @xl:group-first:pt-200">
                <Skeleton className="ml-auto size-5 rounded-full" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
