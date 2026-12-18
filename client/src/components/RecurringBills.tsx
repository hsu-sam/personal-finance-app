import { Icon } from "@iconify/react";
import clsx from "clsx";
import { useState } from "react";
import toast from "react-hot-toast";
import { useListUrlState } from "../hooks/useListUrlState";
import { useEditRecurring, useRecurringList } from "../hooks/useRecurring";
import { getErrorMessage } from "../services/getErrorMessage";
import {
  RECURRING_FILTERS,
  RECURRING_SORTS,
  type GroupTotal,
  type Recurring,
  type RecurringFilter,
  type RecurringKind,
  type RecurringSort,
  type RecurringSummary,
} from "../types/recurring";
import { ActionSelect } from "../ui/ActionSelect";
import { DataTable, type Column } from "../ui/DataTable";
import { Dropdown } from "../ui/Dropdown";
import { SearchInput } from "../ui/SearchInput";
import { formatCurrency, type Currency } from "../utils/money";
import Avatar from "./Avatar";
import Pagination from "./Pagination";
import RecurringStatus from "./RecurringStatus";
import {
  MonthSummarySkeleton,
  RecurringListSkeleton,
  TotalBillsSkeleton,
} from "./Skeletons/RecurringBillSkeleton";
import DeleteRecurringModal from "./modals/DeleteRecurringModal";
import RecurringDetailModal from "./modals/RecurringDetailModal";
import RecurringFormModal from "./modals/RecurringFormModal";

interface RecurringBillsProps {
  kind?: RecurringKind;
}

const sortOptions = RECURRING_SORTS.map(({ value, label }) => ({
  value,
  label,
}));

const isSort = (value: string | null): value is RecurringSort =>
  RECURRING_SORTS.some((sort) => sort.value === value);
const isFilter = (value: string | null): value is RecurringFilter =>
  RECURRING_FILTERS.some((filter) => filter.value === value);

const groupText = ({ count, total }: GroupTotal, currency: Currency) =>
  `${count} (${formatCurrency(total, currency)})`;

function SummaryCards({
  summary,
  kind,
}: {
  summary?: RecurringSummary;
  kind: RecurringKind;
}) {
  const isIncome = kind === "income";
  const rows = summary
    ? [
        {
          label: isIncome ? "Received" : "Paid Bills",
          value: groupText(summary.paid, summary.currency),
        },
        {
          label: "Total Upcoming",
          value: groupText(summary.upcoming, summary.currency),
        },
        {
          label: "Due Soon",
          value: groupText(summary.dueSoon, summary.currency),
          urgent: true,
        },
        ...(summary.overdue.count > 0
          ? [
              {
                label: "Overdue",
                value: groupText(summary.overdue, summary.currency),
                urgent: true,
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-300 md:flex-row xl:flex-col">
      <div className="flex flex-1 flex-col gap-400 rounded-xl bg-grey-900 p-300 text-white md:justify-between">
        <Icon icon="local:recurring-bills" fontSize={32} aria-hidden="true" />
        <div className="flex flex-col gap-150">
          <p className="text-preset-4">
            {isIncome ? "Expected per month" : "Total Bills"}
          </p>
          {summary ? (
            <p className="text-preset-1">
              {formatCurrency(summary.monthlyEstimate, summary.currency)}
            </p>
          ) : (
            <TotalBillsSkeleton />
          )}
          <p className="text-preset-5 text-grey-300">
            Estimated monthly{isIncome ? " income" : " spend"}, across every
            cycle
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-250 rounded-xl bg-white p-250">
        <h2 className="text-preset-3">This month</h2>
        {!summary && <MonthSummarySkeleton />}
        <dl className="flex flex-col">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex justify-between border-b border-grey-100 py-200 first:pt-0 last:border-b-0 last:pb-0"
            >
              <dt
                className={clsx(
                  "text-preset-5",
                  row.urgent ? "text-red" : "text-grey-500",
                )}
              >
                {row.label}
              </dt>
              <dd
                className={clsx(
                  "text-preset-5-bold",
                  row.urgent ? "text-red" : "text-grey-900",
                )}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export default function RecurringBills({
  kind = "subscription",
}: RecurringBillsProps) {
  const { params, update, search, searchInput, setSearchInput, page } =
    useListUrlState();
  const sortParam = params.get("sort");
  const filterParam = params.get("filter");
  const sort: RecurringSort = isSort(sortParam) ? sortParam : "latest";
  const filter: RecurringFilter = isFilter(filterParam) ? filterParam : "all";

  const [selected, setSelected] = useState<Recurring | null>(null);
  const [editing, setEditing] = useState<Recurring | null>(null);
  const [deleting, setDeleting] = useState<Recurring | null>(null);

  const { data, isPending, isError, isPlaceholderData } = useRecurringList({
    kind,
    search,
    sort,
    filter,
    page,
  });
  const { mutate: edit, isPending: isToggling } = useEditRecurring();

  const togglePause = (item: Recurring) => {
    const isPaused = item.status === "paused";
    edit(
      { id: item._id, body: { status: isPaused ? "active" : "paused" } },
      {
        onSuccess: () =>
          toast.success(
            isPaused ? `${item.name} resumed.` : `${item.name} paused.`,
          ),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  const columns: Column<Recurring>[] = [
    {
      id: "name",
      header: kind === "income" ? "Source" : "Bill Title",
      isRowHeader: true,
      cell: (item) => (
        <div className="flex min-w-0 items-center gap-200 text-left">
          <Avatar name={item.name} avatar={item.avatar} color={item.theme} />
          <span className="flex min-w-0 flex-col gap-50">
            <span className="truncate text-preset-4-bold text-grey-900">
              {item.name}
            </span>
          </span>
          {/* Mobile: the whole row opens the details; desktop uses the menu */}
          <button
            type="button"
            onClick={() => setSelected(item)}
            aria-haspopup="dialog"
            aria-label={`View ${item.name} details`}
            className="absolute inset-0 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-grey-900 @xl:hidden"
          />
        </div>
      ),
    },
    {
      id: "due",
      header: "Due Date",
      className: "hidden @xl:table-cell",
      cell: (item) => <RecurringStatus item={item} />,
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      cell: (item) => (
        <span className="flex flex-col items-end gap-50">
          <span
            className={clsx(
              "text-preset-4-bold",
              item.state === "dueSoon" || item.state === "overdue"
                ? "text-red"
                : "text-grey-900",
            )}
          >
            {formatCurrency(item.amount, item.currency)}
          </span>
          <span className="@xl:hidden">
            <RecurringStatus item={item} />
          </span>
          {item.priceRoseRecently && (
            <span className="text-preset-5 text-red">↑ Price went up</span>
          )}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      className: "hidden w-12 @xl:table-cell",
      cell: (item) => (
        <ActionSelect
          ariaLabel={`Actions for ${item.name}`}
          actions={[
            { label: "View details", onSelect: () => setSelected(item) },
            { label: "Edit", onSelect: () => setEditing(item) },
            {
              label: item.status === "paused" ? "Resume" : "Pause",
              onSelect: () => togglePause(item),
              disabled: isToggling,
            },
          ]}
        />
      ),
    },
  ];

  const noun = kind === "income" ? "income sources" : "bills";
  const filtersActive = Boolean(search) || filter !== "all";

  return (
    <div className="grid grid-cols-1 gap-300 xl:grid-cols-[minmax(320px,1fr)_2fr]">
      <SummaryCards summary={data?.summary} kind={kind} />

      <section className="@container flex flex-col gap-300 rounded-xl bg-white px-250 py-300 md:p-400">
        <div className="flex items-center gap-300 @xl:items-end @xl:justify-between">
          <SearchInput
            placeholder={`Search ${noun}`}
            aria-label={`Search ${noun} by name`}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            wrapperClassName="min-w-0 flex-1 @xl:max-w-80"
          />

          {/* Mobile: sort and filter collapse into icon menus */}
          <div className="flex shrink-0 items-center gap-300 @xl:hidden">
            <ActionSelect
              ariaLabel="Sort by"
              trigger={
                <Icon
                  icon="local:sort-mobile"
                  aria-hidden="true"
                  className="size-5"
                />
              }
              actions={RECURRING_SORTS.map((option) => ({
                label: option.label,
                selected: sort === option.value,
                onSelect: () =>
                  update({
                    sort: option.value === "latest" ? null : option.value,
                  }),
              }))}
            />
            <ActionSelect
              ariaLabel={
                filter === "all"
                  ? "Filter"
                  : `Filter: ${RECURRING_FILTERS.find((option) => option.value === filter)?.label}`
              }
              trigger={
                <span className="relative">
                  <Icon
                    icon="local:filter-mobile"
                    aria-hidden="true"
                    className="size-5"
                  />
                  {filter !== "all" && (
                    <span
                      aria-hidden="true"
                      className="absolute -right-50 -top-50 size-100 rounded-full bg-green"
                    />
                  )}
                </span>
              }
              actions={RECURRING_FILTERS.map((option) => ({
                label: option.label,
                selected: filter === option.value,
                onSelect: () =>
                  update({
                    filter: option.value === "all" ? null : option.value,
                  }),
              }))}
            />
          </div>

          <div className="hidden @xl:block @xl:w-40">
            <Dropdown
              label="Sort by"
              options={sortOptions}
              value={sort}
              onChange={(value) =>
                update({ sort: value === "latest" ? null : value })
              }
            />
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter"
          className="hidden flex-wrap gap-100 @xl:flex"
        >
          {RECURRING_FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() =>
                update({ filter: option.value === "all" ? null : option.value })
              }
              className={clsx(
                "cursor-pointer rounded-full border px-200 py-100 text-preset-5 transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-900 focus-visible:ring-offset-2",
                filter === option.value
                  ? "border-grey-900 bg-grey-900 text-white"
                  : "border-beige-500 text-grey-900 hover:bg-beige-100",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {isError ? (
          <p role="alert" className="py-400 text-center text-preset-4 text-red">
            Couldn't load your {noun}. Please try again.
          </p>
        ) : isPending ? (
          <RecurringListSkeleton label={`Loading your ${noun}`} />
        ) : (
          <div
            aria-busy={isPlaceholderData}
            className={clsx(
              isPlaceholderData && "opacity-60 transition-opacity",
            )}
          >
            <DataTable
              caption={`Recurring ${noun}, page ${data.pagination.page} of ${Math.max(data.pagination.totalPages, 1)}`}
              columns={columns}
              rows={data.items}
              getRowKey={(item) => item._id}
              emptyMessage={
                filtersActive
                  ? `No ${noun} match your search or filter.`
                  : kind === "income"
                    ? "No income sources yet. Add your salary or another regular payment."
                    : "Nothing tracked yet. Add what you pay for, like Netflix or your gym."
              }
            />
          </div>
        )}

        {data && (
          <Pagination
            label={`Recurring ${noun} pages`}
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={(next) =>
              update({ page: next === 1 ? null : String(next) })
            }
          />
        )}
      </section>

      {selected && (
        <RecurringDetailModal
          key={selected._id}
          isOpen
          item={selected}
          onClose={() => setSelected(null)}
          onChanged={setSelected}
          onDelete={() => {
            setDeleting(selected);
            setSelected(null);
          }}
        />
      )}
      {editing && (
        <RecurringFormModal
          key={editing._id}
          isOpen
          kind={kind}
          item={editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteRecurringModal
          isOpen
          item={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
