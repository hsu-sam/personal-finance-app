import { Icon } from "@iconify/react";
import { ActionSelect } from "../ui/ActionSelect";
import { useState } from "react";
import EditBudgetModal from "./modals/EditBudgetModal";
import { useGetBudgets } from "../hooks/useBudget";
import { useUserCurrency } from "../hooks/useCurrency";
import { formatDate } from "../utils/date";
import { NavLink } from "react-router";
import BudgetSummary from "./BudgetSummary";
import type { Budgets as Budget } from "../types/budget";
import DeleteBudgetModal from "./modals/DeleteBudgetModal";
import Avatar from "./Avatar";
import { BudgetsSkeleton } from "./Skeletons/BudgetSkeleton";
import { formatCurrency, formatSignedCurrency } from "../utils/money";

export default function Budgets() {
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null);
  const userCurrency = useUserCurrency();
  const { data: budgets, isPending } = useGetBudgets();

  if (isPending) return <BudgetsSkeleton />;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(428px,1fr)_2fr] gap-300">
      <section className="flex h-fit flex-1 flex-col gap-400 rounded-xl bg-white p-400 min-w-85.75">
        <BudgetSummary
          budgets={budgets?.budgets}
          currency={budgets?.summary.currency ?? userCurrency}
          totalSpent={budgets?.summary.totalSpent ?? 0}
          totalLimit={budgets?.summary.totalLimit ?? 0}
        />
      </section>
      <div className="flex flex-col flex-1/2 gap-300">
        {budgets?.budgets?.map((budget) => (
          <div
            key={budget._id}
            className="flex flex-col gap-250 rounded-xl bg-white p-400"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-200">
                <div
                  className="w-4 h-4 bg-green rounded-full"
                  style={{ backgroundColor: budget.theme }}
                ></div>
                <h2 className="text-preset-2">{budget.category}</h2>
              </div>
              <ActionSelect
                ariaLabel="Budget actions"
                actions={[
                  {
                    label: "Edit Budget",
                    onSelect: () => setEditingBudget(budget),
                  },
                  {
                    label: "Delete Budget",
                    onSelect: () => setDeletingBudget(budget),
                    destructive: true,
                    separatorBefore: true,
                  },
                ]}
              />
            </div>
            <div className="flex flex-col gap-200">
              <p className="text-preset-4 text-grey-500 text-start">
                Maximum of {formatCurrency(budget.maximum, budget.currency)}
              </p>
              <div
                className="w-full h-400 bg-beige-100 rounded-sm p-[4px]"
                role="progressbar"
                aria-label={`${budget.category} budget spent`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={budget.progression}
              >
                <div
                  className="h-full rounded-sm"
                  style={{
                    width: `${budget.progression}%`,
                    backgroundColor: budget.theme,
                  }}
                />
              </div>
              <div className="flex items-center justify-between gap-200">
                <div className="flex gap-200  w-full">
                  <div
                    className="w-[4px] min-h-10.75 rounded-lg"
                    style={{ backgroundColor: budget.theme }}
                  ></div>
                  <div className="flex flex-col gap-[4px]">
                    <p className="text-preset-5 text-grey-500">Spent</p>
                    <p className="text-preset-4-bold">
                      {formatCurrency(budget.spent, budget.currency)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-200  w-full">
                  <div className="w-[4px] bg-beige-100 min-h-10.75 rounded-lg"></div>
                  <div className="flex flex-col gap-[4px]">
                    <p className="text-preset-5 text-grey-500">Remaining</p>
                    <p className="text-preset-4-bold">
                      {formatCurrency(budget.remaining, budget.currency)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-250 rounded-xl p-250 bg-beige-100">
              <div className="flex items-center justify-between">
                <p className="text-preset-3">Latest Spending</p>
                <NavLink
                  to={`/transactions?category=${encodeURIComponent(budget.category)}`}
                  className="flex items-center gap-150 text-grey-500 hover:text-grey-900"
                >
                  See All <Icon icon="local:caret-right" fontSize={12} />
                </NavLink>
              </div>
              <div className="flex flex-col gap-150">
                {budget.latestSpending.length > 0 ? (
                  budget.latestSpending.map((spending, index) => (
                    <div
                      key={`${spending.date}-${spending.name}-${index}`}
                      className="flex flex-col gap-150"
                    >
                      <div className="flex items-center">
                        <div className="flex min-w-0 w-full items-center gap-200">
                          <Avatar
                            name={spending.name}
                            avatar={spending.avatar}
                          />
                          <p className="truncate text-preset-5-bold">
                            {spending.name}
                          </p>
                        </div>
                        <div className="flex min-w-17 flex-col gap-[4px]">
                          <p className="text-preset-5-bold text-end">
                            {formatSignedCurrency(
                              spending.amount,
                              spending.currency,
                            )}
                          </p>
                          <p className="text-preset-5 text-grey-500 text-end">
                            {formatDate(spending.date)}
                          </p>
                        </div>
                      </div>
                      {index < budget.latestSpending.length - 1 && (
                        <div className="h-px w-full bg-grey-500" />
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-preset-5 text-center text-grey-500">
                    No recent spending.
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {editingBudget && (
        <EditBudgetModal
          key={editingBudget._id}
          isOpen
          onClose={() => setEditingBudget(null)}
          budget={editingBudget}
        />
      )}
      {deletingBudget && (
        <DeleteBudgetModal
          isOpen
          onClose={() => setDeletingBudget(null)}
          budget={deletingBudget}
        />
      )}
    </div>
  );
}
