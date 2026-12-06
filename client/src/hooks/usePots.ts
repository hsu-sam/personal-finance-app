import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPots, deletePot, getPots, updatePot } from "../services/pots";
import type { PotPayload } from "../types/pots";

type EditPotValues = { id: string; body: Partial<PotPayload> };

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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pots"] }),
  });
};
