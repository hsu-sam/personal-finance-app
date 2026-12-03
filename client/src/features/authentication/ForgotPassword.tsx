import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { NavLink } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from "../../schemas/authSchemas";
import { useForm } from "react-hook-form";
import { useForgotPassword } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";

export default function ForgotPasswordForm() {
  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPassword(data, {
      onSuccess: ({ message }) => {
        toast.success(message);
        reset();
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  };

  return (
    <div className="bg-white rounded-xl flex flex-col gap-400 p-400 min-w-85.75 w-140">
      <div className="flex flex-col gap-100">
        <h1 className="text-preset-1">Forgot Password</h1>
        <p className="text-preset-4 text-grey-500">
          Enter your email address to receive a password reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-400">
        <div className="flex flex-col gap-200">
          <Input
            label="Email"
            type="email"
            {...register("email")}
            error={errors.email?.message}
          />
        </div>
        <Button className="w-full" type="submit" isLoading={isPending}>
          Reset Password
        </Button>
      </form>

      <p className="text-preset-4 text-grey-500 justify-center flex items-center gap-100">
        Remember your password?
        <NavLink to="/login" className="text-grey-900 hover:text-grey-500">
          Login
        </NavLink>
      </p>
    </div>
  );
}
