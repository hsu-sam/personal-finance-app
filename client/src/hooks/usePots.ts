import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPots,
  deletePot,
  depositPot,
  getPots,
  updatePot,
  withdrawPot,
} from "../services/pots";
import type { PotPayload, TransferPotPayload } from "../types/pots";

type EditPotValues = { id: string; body: Partial<PotPayload> };
type TransferPotValue = { id: string; body: Required<TransferPotPayload> };

export const usePots = () => useQuery({ queryKey: ["pots"], queryFn: getPots });

export const useCreatePot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPots,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pots"] }),
  });
};

export const useEditPot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: EditPotValues) => updatePot(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pots"] }),
  });
};

export const useDeletePot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePot,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["pots"] }),
        queryClient.invalidateQueries({ queryKey: ["summary"] }),
      ]),
  });
};

export const useDepositPot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: TransferPotValue) => depositPot(id, body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["pots"] }),
        queryClient.invalidateQueries({ queryKey: ["summary"] }),
      ]),
  });
};

export const useWithdrawPot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: TransferPotValue) => withdrawPot(id, body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["pots"] }),
        queryClient.invalidateQueries({ queryKey: ["summary"] }),
      ]),
  });
};
