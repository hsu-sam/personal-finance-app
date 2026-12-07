import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createRecurring,
  deleteRecurring,
  getRecurring,
  getRecurringHistory,
  payRecurring,
  updateRecurring,
} from "../services/recurring";
import type { RecurringPayload, RecurringQuery } from "../types/recurring";
import { invalidateMoney } from "./useTransactions";

export const useRecurringList = (query: RecurringQuery) =>
  useQuery({
    queryKey: ["recurring", query],
    queryFn: () => getRecurring(query),
    placeholderData: keepPreviousData,
  });

export const useRecurringHistory = (id: string) =>
  useQuery({
    queryKey: ["recurring", "history", id],
    queryFn: () => getRecurringHistory(id),
  });

// Paying adds a transaction, and every change moves the totals, so all money
// views refresh.
export const useCreateRecurring = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRecurring,
    onSuccess: () => invalidateMoney(queryClient),
  });
};

export const useEditRecurring = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: RecurringPayload }) =>
      updateRecurring(id, body),
    onSuccess: () => invalidateMoney(queryClient),
  });
};

export const usePayRecurring = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: payRecurring,
    onSuccess: () => invalidateMoney(queryClient),
  });
};

export const useDeleteRecurring = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRecurring,
    onSuccess: () => invalidateMoney(queryClient),
  });
};
