import { Icon } from "@iconify/react";
import clsx from "clsx";
import { useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import Avatar from "../components/Avatar";
import BudgetSummary from "../components/BudgetSummary";
import RecurringStatus from "../components/RecurringStatus";
import { BudgetChartSkeleton } from "../components/Skeletons/BudgetSkeleton";
import {
  AmountSkeleton,
  LatestTransactionsSkeleton,
  PotItemsSkeleton,
  RecurringPanelSkeleton,
} from "../components/Skeletons/DashboardSkeleton";
import ManageIncomeModal from "../components/modals/ManageIncomeModal";
import RecurringFormModal from "../components/modals/RecurringFormModal";
import { useGetBudgets } from "../hooks/useBudget";
import { useSummary } from "../hooks/useDashboard";
import { usePots } from "../hooks/usePots";
import { useRecurringList } from "../hooks/useRecurring";
import { formatDate } from "../utils/date";
import { formatCurrency, formatSignedCurrency } from "../utils/money";

const MAX_POTS = 4;
const NEXT_RENEWALS = 3;

const UPCOMING_SUBSCRIPTIONS = {
  kind: "subscription",
  search: "",
  sort: "latest",
  filter: "active",
  page: 1,
  limit: NEXT_RENEWALS,
} as const;

const INCOME_SOURCES = {
  kind: "income",
  search: "",
  sort: "latest",
  filter: "all",
  page: 1,
  limit: 1,
} as const;

function Panel({
  title,
  link,
  linkLabel,
  children,
}: {
  title: string;
  link: string;
  linkLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-250 rounded-xl bg-white px-250 py-300 md:p-400">
      <div className="flex items-center justify-between">
        <h2 className="text-preset-2">{title}</h2>
        <NavLink
          to={link}
          className="flex items-center gap-150 text-preset-4 text-grey-500 hover:text-grey-900"
        >
          {linkLabel}{" "}
          <Icon icon="local:caret-right" fontSize={12} aria-hidden="true" />
        </NavLink>
      </div>
      {children}
    </section>
  );
}

function GetStarted({
  onAddIncome,
  onAddSubscription,
}: {
  onAddIncome: () => void;
  onAddSubscription: () => void;
}) {
  const steps = [
    {
      title: "Add your income",
      text: "Your salary or other regular money in. Your balance is built from what you record.",
      action: (
        <button type="button" onClick={onAddIncome} className="step-action">
          Add income
        </button>
      ),
    },
    {
      title: "Add what you pay for",
      text: "Netflix, Spotify, your gym, data plans: see your real monthly total.",
      action: (
        <button
          type="button"
          onClick={onAddSubscription}
          className="step-action"
        >
          Add a subscription
        </button>
      ),
    },
    {
      title: "Get warned before the charge",
      text: "Email reminders are on. Turn them off any time.",
      action: (
        <NavLink to="/settings" className="step-action">
          Reminder settings
        </NavLink>
      ),
    },
  ];

  return (
    <section className="flex flex-col gap-300 rounded-xl bg-white px-250 py-300 md:p-400">
      <div className="flex flex-col gap-100">
        <h2 className="text-preset-2">Get started</h2>
        <p className="text-preset-4 text-grey-500">
          Three steps to see where your money goes. Everything is entered by
          you; we never ask for bank or card details.
        </p>
      </div>
      <ol className="grid gap-200 md:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col gap-150 rounded-xl bg-beige-100 p-250 [&_.step-action]:mt-auto [&_.step-action]:self-start [&_.step-action]:cursor-pointer [&_.step-action]:rounded-lg [&_.step-action]:bg-grey-900 [&_.step-action]:px-200 [&_.step-action]:py-150 [&_.step-action]:text-preset-4-bold [&_.step-action]:text-white [&_.step-action]:hover:bg-grey-500 [&_.step-action]:focus-visible:outline-none [&_.step-action]:focus-visible:ring-2 [&_.step-action]:focus-visible:ring-grey-900 [&_.step-action]:focus-visible:ring-offset-2"
          >
            <span className="text-preset-5-bold text-grey-500">
              Step {index + 1}
            </span>
            <h3 className="text-preset-3">{step.title}</h3>
            <p className="text-preset-5 text-grey-500">{step.text}</p>
            {step.action}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Dashboard() {
  const { data, isPending: isSummaryPending } = useSummary();
  const { data: pots, isPending: isPotsPending } = usePots();
  const { data: budgets, isPending: isBudgetsPending } = useGetBudgets();
  const { data: bills, isPending: isBillsPending } = useRecurringList(
    UPCOMING_SUBSCRIPTIONS,
  );
  const { data: income } = useRecurringList(INCOME_SOURCES);
  const [isIncomeOpen, setIsIncomeOpen] = useState(false);
  const [isAddingSubscription, setIsAddingSubscription] = useState(false);

  const summary = data?.summary;
  const visiblePots = pots?.pots.slice(0, MAX_POTS);
  const isNewUser =
    summary !== undefined &&
    bills !== undefined &&
    income !== undefined &&
    summary.latest.length === 0 &&
    bills.pagination.total === 0 &&
    income.pagination.total === 0;
  const billRows = [
    {
      label: "Paid Bills",
      value: bills?.summary.paid.total,
      color: "bg-green",
    },
    {
      label: "Total Upcoming",
      value: bills?.summary.upcoming.total,
      color: "bg-yellow",
    },
    {
      label: "Due Soon",
      value: bills?.summary.dueSoon.total,
      color: "bg-cyan",
    },
  ];

  return (
    <div className="flex flex-col gap-400">
      {isNewUser && (
        <GetStarted
          onAddIncome={() => setIsIncomeOpen(true)}
          onAddSubscription={() => setIsAddingSubscription(true)}
        />
      )}

      <div className="grid gap-150 md:grid-cols-3 md:gap-300">
        <div className="flex flex-col gap-150 rounded-xl bg-grey-900 p-250 text-white md:p-300">
          <p className="text-preset-4">Current Balance</p>
          {isSummaryPending ? (
            <AmountSkeleton label="Loading balance" tone="dark" />
          ) : (
            <p
              className={clsx(
                "text-preset-1",
                summary && summary.balance < 0 && "text-red",
              )}
            >
              {formatCurrency(summary?.balance)}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-150 rounded-xl bg-white p-250 md:p-300">
          <div className="flex items-center justify-between gap-100">
            <p className="text-preset-4 text-grey-500">Income this month</p>
            <button
              type="button"
              onClick={() => setIsIncomeOpen(true)}
              className="cursor-pointer text-preset-5-bold text-grey-500 underline-offset-2 hover:text-grey-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-900"
            >
              Manage income
            </button>
          </div>
          {isSummaryPending ? (
            <AmountSkeleton label="Loading income" />
          ) : (
            <p className="text-preset-1">{formatCurrency(summary?.income)}</p>
          )}
        </div>
        <div className="flex flex-col gap-150 rounded-xl bg-white p-250 md:p-300">
          <p className="text-preset-4 text-grey-500">Expenses this month</p>
          {isSummaryPending ? (
            <AmountSkeleton label="Loading expenses" />
          ) : (
            <p className="text-preset-1">{formatCurrency(summary?.expenses)}</p>
          )}
        </div>
      </div>

      <div className="grid gap-300 xl:grid-cols-[3fr_2fr] xl:items-start">
        <div className="flex min-w-0 flex-col gap-300">
          <Panel title="Pots" link="/pots" linkLabel="See Details">
            <div className="flex flex-col gap-250 md:flex-row md:items-center">
              <div className="flex flex-1 items-center gap-200 rounded-xl bg-beige-100 p-200">
                <Icon icon="local:pot" fontSize={40} aria-hidden="true" />
                <div className="flex flex-col gap-150">
                  <p className="text-preset-4 text-grey-500">Total Saved</p>
                  {isPotsPending ? (
                    <AmountSkeleton label="Loading total saved" tone="muted" />
                  ) : (
                    <p className="text-preset-1">
                      {formatCurrency(pots?.total_saved)}
                    </p>
                  )}
                </div>
              </div>
              {isPotsPending ? (
                <div className="flex-1">
                  <PotItemsSkeleton />
                </div>
              ) : (
                <ul className="grid flex-1 grid-cols-2 gap-200">
                  {visiblePots?.map((pot) => (
                    <li key={pot._id} className="flex gap-200">
                      <span
                        aria-hidden="true"
                        className="min-h-10.75 w-[4px] rounded-lg"
                        style={{ backgroundColor: pot.theme }}
                      />
                      <span className="flex min-w-0 flex-col gap-[4px]">
                        <span className="truncate text-preset-5 text-grey-500">
                          {pot.name}
                        </span>
                        <span className="text-preset-4-bold">
                          {formatCurrency(pot.total)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Panel>

          <Panel title="Transactions" link="/transactions" linkLabel="View All">
            {isSummaryPending ? (
              <LatestTransactionsSkeleton />
            ) : summary?.latest.length ? (
              <ul className="flex flex-col divide-y divide-grey-100">
                {summary.latest.map((transaction) => (
                  <li
                    key={transaction._id}
                    className="flex items-center justify-between gap-200 py-250 first:pt-0 last:pb-0"
                  >
                    <span className="flex min-w-0 items-center gap-200">
                      <Avatar
                        name={transaction.name}
                        avatar={transaction.avatar}
                      />
                      <span className="truncate text-preset-4-bold">
                        {transaction.name}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-100">
                      <span
                        className={clsx(
                          "text-preset-4-bold",
                          transaction.amount > 0
                            ? "text-green"
                            : "text-grey-900",
                        )}
                      >
                        {formatSignedCurrency(transaction.amount)}
                      </span>
                      <span className="text-preset-5 text-grey-500">
                        {formatDate(transaction.date)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-preset-4 text-grey-500">
                No transactions yet.
              </p>
            )}
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-300">
          <Panel title="Budgets" link="/budgets" linkLabel="See Details">
            {isBudgetsPending ? (
              <BudgetChartSkeleton horizontal />
            ) : (
              <BudgetSummary
                budgets={budgets?.budgets}
                totalSpent={budgets?.summary.totalSpent ?? 0}
                totalLimit={budgets?.summary.totalLimit ?? 0}
                layout="horizontal"
                showSpent={false}
              />
            )}
          </Panel>

          <Panel
            title="Recurring Bills"
            link="/recurring-bills"
            linkLabel="See Details"
          >
            {isBillsPending ? (
              <RecurringPanelSkeleton
                labels={billRows.map((row) => row.label)}
              />
            ) : (
              <>
                <p className="text-preset-4 text-grey-500">
                  About{" "}
                  <span className="text-preset-4-bold text-grey-900">
                    {formatCurrency(bills?.summary.monthlyEstimate)}
                  </span>{" "}
                  a month
                </p>
                <ul className="flex flex-col gap-150">
                  {billRows.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-center justify-between rounded-lg bg-beige-100 px-200 py-250"
                    >
                      <span className="flex items-center gap-200">
                        <span
                          aria-hidden="true"
                          className={clsx(
                            "h-full min-h-5 w-[4px] rounded-lg",
                            row.color,
                          )}
                        />
                        <span className="text-preset-4 text-grey-500">
                          {row.label}
                        </span>
                      </span>
                      <span className="text-preset-4-bold">
                        {formatCurrency(row.value)}
                      </span>
                    </li>
                  ))}
                </ul>
                {bills && bills.items.length > 0 && (
                  <div className="flex flex-col gap-150">
                    <h3 className="text-preset-4-bold">Next renewals</h3>
                    <ul className="flex flex-col gap-150">
                      {bills.items.map((item) => (
                        <li
                          key={item._id}
                          className="flex items-center justify-between gap-200"
                        >
                          <span className="flex min-w-0 items-center gap-150">
                            <Avatar
                              name={item.name}
                              avatar={item.avatar}
                              color={item.theme}
                              className="size-300"
                            />
                            <span className="flex min-w-0 flex-col">
                              <span className="truncate text-preset-5-bold">
                                {item.name}
                              </span>
                              <RecurringStatus item={item} />
                            </span>
                          </span>
                          <span className="text-preset-4-bold">
                            {formatCurrency(item.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </Panel>
        </div>
      </div>

      <ManageIncomeModal
        isOpen={isIncomeOpen}
        onClose={() => setIsIncomeOpen(false)}
      />
      {isAddingSubscription && (
        <RecurringFormModal
          isOpen
          kind="subscription"
          onClose={() => setIsAddingSubscription(false)}
        />
      )}
    </div>
  );
}
