import { useForm } from "react-hook-form";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { Icon } from "@iconify/react";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "../../schemas/authSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { useResetPassword } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";

export default function ResetPasswordForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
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
        onSuccess: ({ message }) => {
          toast.success(message);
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
            type="password"
            description="Passwords must be at least 8 characters"
            {...register("password")}
            error={errors.password?.message}
            endIcon={<Icon icon="local:show-password" className="text-sm" />}
          />
          <Input
            label="Confirm New Password"
            type="password"
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
            endIcon={<Icon icon="local:show-password" className="text-sm" />}
          />
        </div>
        <Button className="w-full" type="submit" isLoading={isPending}>
          Reset Password
        </Button>
      </form>
    </div>
  );
}
