import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateNotifications } from "../services/user";

export const useUpdateNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateNotifications,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["user"] }),
  });
};
