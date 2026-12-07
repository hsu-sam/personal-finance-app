import { NavLink } from "react-router";
import { useSummary } from "../hooks/useDashboard";
import { Icon } from "@iconify/react";
import { usePots } from "../hooks/usePots";
import { useGetBudgets } from "../hooks/useBudget";
import BudgetSummary from "../components/BudgetSummary";
import { formatCurrency } from "../utils/money";

const MAX_POTS = 4;

export default function Dashboard() {
  const { data } = useSummary();
  const { data: pots } = usePots();
  const { data: budgets } = useGetBudgets();

  const visiblePots = pots?.pots.slice(0, MAX_POTS);
  return (
    <div className="flex flex-col gap-400">
      <div className="flex gap-300">
        <div className="bg-grey-900 p-300 rounded-xl w-full flex flex-col gap-150 text-white">
          <p className="text-preset-4">Current Balance</p>
          <p className="text-preset-1">
            {formatCurrency(data?.summary.balance)}
          </p>
        </div>

        <div className="bg-white p-300 rounded-xl w-full flex flex-col gap-150">
          <p className="text-preset-4">Income</p>
          <p className="text-preset-1">
            {formatCurrency(data?.summary.income)}
          </p>
        </div>

        <div className="bg-white p-300 rounded-xl w-full flex flex-col gap-150">
          <p className="text-preset-4">Expenses</p>
          <p className="text-preset-1">
            {formatCurrency(data?.summary.expenses)}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start gap-300">
        <div className=" flex flex-col gap-300 min-w-152 w-full">
          <div className="bg-white flex flex-col gap-300 p-400 rounded-xl">
            <div className="flex items-center justify-between">
              <p className="text-preset-2">Pots</p>
              <NavLink
                to="/pots"
                className="flex items-center gap-150 text-grey-500 hover:text-grey-900"
              >
                See details <Icon icon="local:caret-right" fontSize={12} />
              </NavLink>
            </div>

            <div className="flex items-center gap-250">
              <div className="flex items-center gap-200 p-200 bg-beige-100 rounded-xl flex-1">
                <Icon icon="local:pot" fontSize={40} />
                <div className="flex flex-col gap-150">
                  <p className="text-preset-4">Total Saved</p>
                  <p className="text-preset-1">
                    {formatCurrency(pots?.total_saved)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 content-between gap-300 flex-1 ">
                {visiblePots?.map((pot) => (
                  <div key={pot._id} className="flex gap-200 w-full">
                    <div
                      className="w-[4px] min-h-10.75 rounded-lg"
                      style={{ backgroundColor: pot.theme }}
                    ></div>
                    <div className="flex flex-col gap-[4px]">
                      <p className="text-preset-5 text-grey-500">{pot.name}</p>
                      <p className="text-preset-4-bold">
                        {formatCurrency(pot.total)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white flex flex-col gap-300 p-400 rounded-xl">
            <div className="flex items-center justify-between">
              <p className="text-preset-2">Transactions</p>
              <NavLink
                to="/transactions"
                className="flex items-center gap-150 text-grey-500 hover:text-grey-900"
              >
                View All <Icon icon="local:caret-right" fontSize={12} />
              </NavLink>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-300 min-w-107 w-full">
          <div className="bg-white flex flex-col gap-300 p-400 rounded-xl">
            <div className="flex items-center justify-between">
              <p className="text-preset-2">Budgets</p>
              <NavLink
                to="/budgets"
                className="flex items-center gap-150 text-grey-500 hover:text-grey-900"
              >
                See details <Icon icon="local:caret-right" fontSize={12} />
              </NavLink>
            </div>
            <BudgetSummary
              budgets={budgets?.budgets}
              totalSpent={budgets?.summary.totalSpent ?? 0}
              totalLimit={budgets?.summary.totalLimit ?? 0}
              layout="horizontal"
              showSpent={false}
            />
          </div>

          <div className="bg-white flex flex-col gap-300 p-400 rounded-xl">
            <div className="flex items-center justify-between">
              <p className="text-preset-2">Recurring Bills</p>
              <NavLink
                to="/recurring-bills"
                className="flex items-center gap-150 text-grey-500 hover:text-grey-900"
              >
                See details <Icon icon="local:caret-right" fontSize={12} />
              </NavLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
