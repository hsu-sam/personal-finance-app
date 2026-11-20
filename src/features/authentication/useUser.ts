import { useState } from "react";

export function useUser() {
  const { isLoading, data: user } = useState();

  return { isLoading, user, isAuthenticated: user?.role === "authenticated" };
}
