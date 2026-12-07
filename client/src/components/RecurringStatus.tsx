import { Icon } from "@iconify/react";
import clsx from "clsx";
import type { Recurring } from "../types/recurring";
import { dueLabel, STATE_LABELS } from "../utils/recurring";

/** The due label in the state's colour, with an icon whose name is read out. */
export default function RecurringStatus({ item }: { item: Recurring }) {
  const urgent = item.state === "dueSoon" || item.state === "overdue";

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-100 text-preset-5",
        item.state === "paid" && "text-green",
        urgent && "text-red",
        !urgent && item.state !== "paid" && "text-grey-500",
      )}
    >
      {dueLabel(item)}
      {(item.state === "paid" || urgent) && (
        <Icon
          icon={item.state === "paid" ? "local:bill-paid" : "local:bill-due"}
          role="img"
          aria-label={STATE_LABELS[item.state]}
        />
      )}
      {(item.state === "paused" || item.state === "overdue") && (
        <span className="text-preset-5-bold">· {STATE_LABELS[item.state]}</span>
      )}
    </span>
  );
}
