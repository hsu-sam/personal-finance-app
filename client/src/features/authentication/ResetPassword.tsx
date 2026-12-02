import { useForm } from "react-hook-form";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { Icon } from "@iconify/react";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "../../schemas/authSchemas";
import { zodResolver } from "@hookform/resolvers/zod";

export default function ResetPasswordForm() {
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

  const onSubmit = (data: ResetPasswordFormData) => {
    console.log(data);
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
        <Button className="w-full" type="submit">
          Reset Password
        </Button>
      </form>
    </div>
  );
}
