import { useForm } from "react-hook-form";
import { useState } from "react";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { Icon } from "@iconify/react";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "../../schemas/authSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, NavLink, useNavigate, useParams } from "react-router";
import { useResetPassword } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";

export default function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const { token } = useParams();
  const { mutate: resetPassword, isPending } = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  if (!token) return <Navigate to="/forgot-password" replace />;

  const onSubmit = (data: ResetPasswordFormData) => {
    resetPassword(
      { token, ...data },
      {
        onSuccess: () => {
          toast.success("Password reset successfully. You can now log in.");
          navigate("/login", { replace: true });
        },
        onError: (error) => {
          toast.error(getErrorMessage(error));
        },
      },
    );
  };

  return (
    <div className="bg-white rounded-xl flex flex-col gap-400 p-400 min-w-85.75 w-140">
      <div className="flex flex-col gap-100">
        <h1 className="text-preset-1">Reset your password</h1>
        <p className="text-preset-4 text-grey-500">Set your new password.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-400">
        <div className="flex flex-col gap-200">
          <Input
            label="New Password"
            type={showPassword ? "text" : "password"}
            description="Passwords must be at least 8 characters"
            {...register("password")}
            error={errors.password?.message}
            endAction={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="inline-flex cursor-pointer items-center justify-center rounded text-grey-500 hover:text-grey-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grey-900"
              >
                <Icon
                  aria-hidden="true"
                  icon={
                    showPassword ? "local:hide-password" : "local:show-password"
                  }
                  className="text-sm"
                />
              </button>
            }
          />
          <Input
            label="Confirm New Password"
            type={showConfirmPassword ? "text" : "password"}
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
            endAction={
              <button
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                aria-pressed={showConfirmPassword}
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                className="inline-flex cursor-pointer items-center justify-center rounded text-grey-500 hover:text-grey-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grey-900"
              >
                <Icon
                  aria-hidden="true"
                  icon={
                    showConfirmPassword
                      ? "local:hide-password"
                      : "local:show-password"
                  }
                  className="text-sm"
                />
              </button>
            }
          />
        </div>
        <Button className="w-full" type="submit" isLoading={isPending}>
          Reset Password
        </Button>
      </form>

      <p className="text-preset-4 text-grey-500 justify-center flex items-center gap-100">
        Go back to
        <NavLink to="/login" className="text-grey-900">
          Login
        </NavLink>
      </p>
    </div>
  );
}
