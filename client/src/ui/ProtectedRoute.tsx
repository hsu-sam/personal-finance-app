import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useUser } from "../features/authentication/useUser";

type ProtectedRouteProps = {
  children: ReactNode;
};

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoading, isAuthenticated } = useUser();

  if (isLoading)
    return (
      <div className="flex h-screen items-center justify-center">Loading</div>
    );

  if (!isAuthenticated)
    return <Navigate to="/login" replace state={{ from: location }} />;

  return children;
}

export default ProtectedRoute;
