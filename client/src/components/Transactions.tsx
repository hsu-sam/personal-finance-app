import clsx from "clsx";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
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

const Amount = ({ amount }: { amount: number }) => (
  <span
    className={clsx(
      "text-preset-4-bold",
      amount > 0 ? "text-green" : "text-grey-900",
    )}
  >
    {formatSignedCurrency(amount)}
  </span>
);

export default function Transactions() {
  // Search, sort, category and page live in the URL, so a refresh, the back
  // button and links such as a budget's "See All" keep them.
  const [params, setParams] = useSearchParams();
  const sortParam = params.get("sort");
  const categoryParam = params.get("category");
  const sort: TransactionSort = isSort(sortParam) ? sortParam : "latest";
  const category = isCategory(categoryParam) ? categoryParam : undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const search = params.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput.trim());

  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  /** Any change other than the page itself starts again from page 1. */
  const update = (changes: Record<string, string | null>, replace = false) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        if (!("page" in changes)) next.delete("page");
        return next;
      },
      { replace },
    );
  };

  useEffect(() => {
    if (debouncedSearch !== search) {
      // Typing shouldn't fill the history with one entry per word.
      update({ search: debouncedSearch || null }, true);
    }
    // Only the debounced text should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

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
          <Amount amount={transaction.amount} />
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
      <div className="flex flex-col gap-300 @xl:flex-row @xl:items-end @xl:justify-between">
        <SearchInput
          placeholder="Search transactions"
          aria-label="Search transactions by name or amount"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          wrapperClassName="@xl:max-w-80"
        />
        <div className="flex gap-300">
          <Dropdown
            label="Sort by"
            options={sortOptions}
            value={sort}
            onChange={(value) =>
              update({ sort: value === "latest" ? null : value })
            }
            wrapperClassName="flex-1 @xl:w-28 @xl:flex-none"
          />
          <Dropdown
            label="Category"
            options={categoryOptions}
            value={category ?? ALL_CATEGORIES}
            onChange={(value) =>
              update({ category: value === ALL_CATEGORIES ? null : value })
            }
            wrapperClassName="flex-1 @xl:w-44 @xl:flex-none"
          />
        </div>
      </div>

      {isError ? (
        <p role="alert" className="py-400 text-center text-preset-4 text-red">
          Couldn't load transactions. Please try again.
        </p>
      ) : isPending ? (
        <p className="py-400 text-center text-preset-4 text-grey-500">
          Loading transactions…
        </p>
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
