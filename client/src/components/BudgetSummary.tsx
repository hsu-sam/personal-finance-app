import { ArcElement, Chart, DoughnutController, Tooltip } from "chart.js";
import { useEffect, useRef } from "react";
import type { Budgets as Budget } from "../types/budget";
import {
  formatCurrency,
  formatShortCurrency,
  type Currency,
} from "../utils/money";

Chart.register(ArcElement, DoughnutController, Tooltip);

const EMPTY_BUDGETS: Budget[] = [];

/**
 * Font size that keeps text inside the chart's hole, as amounts in naira or
 * CFA run long. `room` is the hole's width in average characters, as a
 * percentage of the chart's width.
 */
const fitInside = (text: string, room: number, max: string) =>
  `min(${max}, ${room / text.length}cqw)`;

interface BudgetSummaryProps {
  budgets: Budget[] | undefined;
  /** What the totals and display amounts are in. */
  currency: Currency;
  totalSpent: number;
  totalLimit: number;
  layout?: "stacked" | "horizontal";
  showSpent?: boolean;
}

export default function BudgetSummary({
  budgets,
  currency,
  totalSpent,
  totalLimit,
  layout = "stacked",
  showSpent = true,
}: BudgetSummaryProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const budgetList = budgets ?? EMPTY_BUDGETS;
  const spentText = formatShortCurrency(totalSpent, currency);
  const limitText = `of ${formatShortCurrency(totalLimit, currency)} limit`;
  const isHorizontal = layout === "horizontal";

  useEffect(() => {
    if (!chartRef.current) return;

    const hasSpending = budgetList.some((budget) => budget.displaySpent > 0);
    const chart = new Chart(chartRef.current, {
      type: "doughnut",
      data: {
        labels: hasSpending
          ? budgetList.map((budget) => budget.category)
          : ["No spending"],
        datasets: [
          {
            data: hasSpending
              ? budgetList.map((budget) => budget.displaySpent)
              : [1],
            backgroundColor: hasSpending
              ? budgetList.map((budget) => budget.theme)
              : ["#F2F2F2"],
            borderWidth: 0,
            spacing: 2,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: hasSpending,
            callbacks: {
              label: (context) =>
                `${context.label}: ${formatCurrency(context.parsed, currency)}`,
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [budgetList, currency]);

  return (
    <div
      className={`flex flex-col h-fit gap-400 ${
        isHorizontal ? "md:flex-row md:items-center" : ""
      }`}
    >
      <div
        className={`@container relative mx-auto aspect-square w-full min-w-0 max-w-62  ${
          isHorizontal ? "md:mx-0 md:max-w-108 md:flex-1" : ""
        }`}
      >
        <canvas
          ref={chartRef}
          role="img"
          aria-label="Doughnut chart showing spending by budget category"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p
            className="text-preset-1 font-bold"
            style={{ fontSize: fitInside(spentText, 110, "2rem") }}
          >
            {spentText}
          </p>
          <p
            className="text-preset-5 text-grey-500"
            style={{ fontSize: fitInside(limitText, 125, "0.75rem") }}
          >
            {limitText}
          </p>
        </div>
      </div>
      <div
        className={`flex min-w-0 flex-col gap-300 ${
          isHorizontal ? "md:flex-1" : ""
        }`}
      >
        {!isHorizontal && <h2 className="text-preset-2">Spending Summary</h2>}
        <div className="flex flex-col">
          {budgetList.length > 0 ? (
            budgetList.map((budget) => (
              <div
                key={budget._id}
                className="flex flex-wrap items-center justify-between gap-x-200 gap-y-100 border-b border-grey-100 py-200 last:border-b-0"
              >
                <div className="flex min-w-0 items-center gap-200">
                  <div
                    className="min-h-5.5 w-[4px] shrink-0 rounded-lg"
                    style={{ backgroundColor: budget.theme }}
                  />
                  <p className="truncate text-preset-4">{budget.category}</p>
                </div>
                {showSpent ? (
                  <div className="ml-auto flex shrink-0 items-center gap-100">
                    <p className="text-preset-3">
                      {formatCurrency(budget.displaySpent, currency)}
                    </p>
                    <p className="text-preset-5 text-grey-500">
                      of {formatCurrency(budget.displayMaximum, currency)}
                    </p>
                  </div>
                ) : (
                  <p className="ml-auto shrink-0 text-preset-3">
                    {formatCurrency(budget.displayMaximum, currency)}
                  </p>
                )}
              </div>
            ))
          ) : (
            <p className="text-preset-5 text-grey-500">No budgets yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
