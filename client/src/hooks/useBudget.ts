import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BudgetPayload } from "../types/budget";
import {
  createBudget,
  deleteBudget,
  getBudget,
  updateBudget,
} from "../services/budget";

type EditBudgetValues = { id: string; body: Partial<BudgetPayload> };

export const useGetBudgets = () =>
  useQuery({ queryKey: ["budgets"], queryFn: getBudget });

export const useCreateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBudget,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["budgets"] }),
  });
};

export const useEditBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: EditBudgetValues) => updateBudget(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["budgets"] }),
  });
};

export const useDeleteBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBudget,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["budgets"] }),
  });
};
