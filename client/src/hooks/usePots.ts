import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPots, getPots } from "../services/pots";

export const usePots = () => useQuery({ queryKey: ["pots"], queryFn: getPots });

export const useCreatePot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPots,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pots"] }),
  });
};
