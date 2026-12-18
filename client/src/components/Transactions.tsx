import { Icon } from "@iconify/react";
import clsx from "clsx";
import { useState } from "react";
import { useListUrlState } from "../hooks/useListUrlState";
import { useTransactions } from "../hooks/useTransactions";
import {
  TRANSACTION_SORTS,
  type Transaction,
  type TransactionSort,
} from "../types/transaction";
import { ActionSelect } from "../ui/ActionSelect";
import { DataTable, type Column } from "../ui/DataTable";
import { Dropdown } from "../ui/Dropdown";
import { SearchInput } from "../ui/SearchInput";
import { formatDate } from "../utils/date";
import { formatSignedCurrency } from "../utils/money";
import { TRANSACTION_CATEGORIES } from "../utils/transactionCategory";
import Avatar from "./Avatar";
import Pagination from "./Pagination";
import { TransactionListSkeleton } from "./Skeletons/TransactionSkeleton";
import DeleteTransactionModal from "./modals/DeleteTransactionModal";
import TransactionFormModal from "./modals/TransactionFormModal";

const ALL_CATEGORIES = "all";

const sortOptions = TRANSACTION_SORTS.map(({ value, label }) => ({
  value,
  label,
}));
const categoryOptions = [
  { value: ALL_CATEGORIES, label: "All Transactions" },
  ...TRANSACTION_CATEGORIES.map((category) => ({
    value: category,
    label: category,
  })),
];

const isSort = (value: string | null): value is TransactionSort =>
  TRANSACTION_SORTS.some((sort) => sort.value === value);
const isCategory = (value: string | null): value is string =>
  TRANSACTION_CATEGORIES.some((category) => category === value);

const Amount = ({
  amount,
  currency,
}: Pick<Transaction, "amount" | "currency">) => (
  <span
    className={clsx(
      "text-preset-4-bold",
      amount > 0 ? "text-green" : "text-grey-900",
    )}
  >
    {formatSignedCurrency(amount, currency)}
  </span>
);

export default function Transactions() {
  const { params, update, search, searchInput, setSearchInput, page } =
    useListUrlState();
  const sortParam = params.get("sort");
  const categoryParam = params.get("category");
  const sort: TransactionSort = isSort(sortParam) ? sortParam : "latest";
  const category = isCategory(categoryParam) ? categoryParam : undefined;

  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const { data, isPending, isError, isPlaceholderData } = useTransactions({
    search,
    sort,
    category,
    page,
  });

  const columns: Column<Transaction>[] = [
    {
      id: "name",
      header: "Recipient / Sender",
      isRowHeader: true,
      cell: (transaction) => (
        <div className="flex min-w-0 items-center gap-200">
          <Avatar name={transaction.name} avatar={transaction.avatar} />
          <div className="flex min-w-0 flex-col gap-50">
            <span className="truncate text-preset-4-bold text-grey-900">
              {transaction.name}
            </span>
            <span className="text-preset-5 text-grey-500 @xl:hidden">
              {transaction.category}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      className: "hidden @xl:table-cell",
      cell: (transaction) => (
        <span className="text-preset-5 text-grey-500">
          {transaction.category}
        </span>
      ),
    },
    {
      id: "date",
      header: "Transaction Date",
      className: "hidden @xl:table-cell",
      cell: (transaction) => (
        <span className="text-preset-5 text-grey-500">
          {formatDate(transaction.date)}
        </span>
      ),
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      cell: (transaction) => (
        <div className="flex flex-col items-end gap-50">
          <Amount amount={transaction.amount} currency={transaction.currency} />
          <span className="text-preset-5 text-grey-500 @xl:hidden">
            {formatDate(transaction.date)}
          </span>
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      className: "w-500",
      cell: (transaction) => (
        <ActionSelect
          ariaLabel={`Actions for ${transaction.name}`}
          actions={[
            { label: "Edit", onSelect: () => setEditing(transaction) },
            {
              label: "Delete",
              onSelect: () => setDeleting(transaction),
              destructive: true,
              separatorBefore: true,
            },
          ]}
        />
      ),
    },
  ];

  const filtersActive = Boolean(search || category);

  return (
    <section className="@container flex flex-col gap-300 rounded-xl bg-white px-250 py-300 md:p-400">
      <div className="flex items-center gap-300 @xl:items-end @xl:justify-between">
        <SearchInput
          placeholder="Search transactions"
          aria-label="Search transactions by name or amount"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          wrapperClassName="min-w-0 flex-1 @xl:max-w-80"
        />

        {/* Mobile: sort and category collapse into icon menus */}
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
            menuClassName="max-h-80 overflow-y-auto"
            actions={sortOptions.map((option) => ({
              label: option.label,
              selected: sort === option.value,
              onSelect: () =>
                update({
                  sort: option.value === "latest" ? null : option.value,
                }),
            }))}
          />
          <ActionSelect
            ariaLabel={category ? `Category: ${category}` : "Category"}
            trigger={
              <span className="relative">
                <Icon
                  icon="local:filter-mobile"
                  aria-hidden="true"
                  className="size-5"
                />
                {category && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-50 -top-50 size-100 rounded-full bg-green"
                  />
                )}
              </span>
            }
            menuClassName="max-h-80 overflow-y-auto"
            actions={categoryOptions.map((option) => ({
              label: option.label,
              selected: (category ?? ALL_CATEGORIES) === option.value,
              onSelect: () =>
                update({
                  category:
                    option.value === ALL_CATEGORIES ? null : option.value,
                }),
            }))}
          />
        </div>

        <div className="hidden gap-300 @xl:flex">
          <Dropdown
            label="Sort by"
            options={sortOptions}
            value={sort}
            onChange={(value) =>
              update({ sort: value === "latest" ? null : value })
            }
            wrapperClassName="w-28"
          />
          <Dropdown
            label="Category"
            options={categoryOptions}
            value={category ?? ALL_CATEGORIES}
            onChange={(value) =>
              update({ category: value === ALL_CATEGORIES ? null : value })
            }
            wrapperClassName="w-44"
          />
        </div>
      </div>

      {isError ? (
        <p role="alert" className="py-400 text-center text-preset-4 text-red">
          Couldn't load transactions. Please try again.
        </p>
      ) : isPending ? (
        <TransactionListSkeleton />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={clsx(isPlaceholderData && "opacity-60 transition-opacity")}
        >
          <DataTable
            caption={`Transactions, page ${data.pagination.page} of ${Math.max(data.pagination.totalPages, 1)}`}
            columns={columns}
            rows={data.transactions}
            getRowKey={(transaction) => transaction._id}
            emptyMessage={
              filtersActive
                ? "No transactions match your search or filter."
                : "No transactions yet. Add your first one to start tracking."
            }
          />
        </div>
      )}

      {data && (
        <Pagination
          label="Transactions pages"
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onPageChange={(next) =>
            update({ page: next === 1 ? null : String(next) })
          }
        />
      )}

      {editing && (
        <TransactionFormModal
          key={editing._id}
          isOpen
          onClose={() => setEditing(null)}
          transaction={editing}
        />
      )}
      {deleting && (
        <DeleteTransactionModal
          isOpen
          onClose={() => setDeleting(null)}
          transaction={deleting}
        />
      )}
    </section>
  );
}
