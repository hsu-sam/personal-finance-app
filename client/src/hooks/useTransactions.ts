import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from "../services/transactions";
import type {
  TransactionPayload,
  TransactionQuery,
} from "../types/transaction";

type EditTransactionValues = {
  id: string;
  body: Partial<TransactionPayload>;
};

/** Everything that shows a balance, totals or spending. */
export const invalidateMoney = (queryClient: QueryClient) =>
  Promise.all(
    ["transactions", "summary", "budgets", "pots", "recurring", "user"].map(
      (key) => queryClient.invalidateQueries({ queryKey: [key] }),
    ),
  );

export const useTransactions = (query: TransactionQuery) =>
  useQuery({
    queryKey: ["transactions", query],
    queryFn: () => getTransactions(query),
    // Keeps the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
  });

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTransaction,
    onSuccess: () => invalidateMoney(queryClient),
  });
};

export const useEditTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: EditTransactionValues) =>
      updateTransaction(id, body),
    onSuccess: () => invalidateMoney(queryClient),
  });
};

export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => invalidateMoney(queryClient),
  });
};
