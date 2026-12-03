import { Navigate, useNavigate, useParams } from "react-router";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";

import { getErrorMessage } from "../../services/getErrorMessage";
import { useVerifyEmail } from "../../hooks/useAuth";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const { token } = useParams();
  const hasVerified = useRef(false);

  const { mutate: verifyEmail, isPending, isError, error } = useVerifyEmail();

  useEffect(() => {
    if (!token || hasVerified.current) return;

    hasVerified.current = true;

    verifyEmail(token, {
      onSuccess: () => {
        toast.success("Email verified successfully.");
        navigate("/login", { replace: true });
      },
    });
  }, [token, verifyEmail, navigate]);

  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="bg-white rounded-xl flex flex-col items-center text-center gap-400 p-600 min-w-85.75 w-140">
      {isPending && (
        <>
          <div className="w-10 h-10 border-4 border-grey-300 border-t-blue-600 rounded-full animate-spin" />

          <h1 className="text-preset-1">Verifying your email...</h1>

          <p className="text-preset-4 text-grey-900">
            Please wait while we verify your email address.
          </p>
        </>
      )}

      {isError && (
        <>
          <h1 className="text-preset-1">Verification failed</h1>

          <p className="text-preset-4 text-red-500" role="alert">
            {getErrorMessage(error)}
          </p>
        </>
      )}
    </div>
  );
}
