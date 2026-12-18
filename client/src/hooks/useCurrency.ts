import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "../features/authentication/useUser";
import { updateCurrency } from "../services/user";
import type { Currency } from "../utils/money";
import { invalidateMoney } from "./useTransactions";

/** The currency from Settings, which new amounts start in. */
export const useUserCurrency = (): Currency =>
  useUser().user?.currency ?? "USD";

export const useUpdateCurrency = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCurrency,
    onSuccess: () => invalidateMoney(queryClient),
  });
};
