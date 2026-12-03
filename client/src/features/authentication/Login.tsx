import { NavLink, useNavigate } from "react-router";
import { useState } from "react";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { Icon } from "@iconify/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "../../schemas/authSchemas";
import { useLogin } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormData) => {
    login(data, {
      onSuccess: () => {
        navigate("/home", { replace: true });
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  };

  return (
    <div className="bg-white rounded-xl flex flex-col gap-400 p-400 min-w-85.75 w-140">
      <h1 className="text-preset-1">Login</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-400">
        <div className="flex flex-col gap-200">
          <Input
            label="Email"
            type="email"
            {...register("email")}
            error={errors.email?.message}
          />
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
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
        </div>
        <div className="flex flex-col gap-200">
          <NavLink
            to="/forgot-password"
            className="text-grey-900 hover:text-grey-500 text-preset-4 text-start w-fit"
          >
            Forgot Password?
          </NavLink>
          <Button className="w-full" type="submit" isLoading={isPending}>
            Login
          </Button>
        </div>
      </form>

      <p className="text-preset-4 text-grey-500 justify-center flex items-center gap-100">
        Need to create an account?
        <NavLink to="/signup" className="text-grey-900 hover:text-grey-500">
          Sign Up
        </NavLink>
      </p>
    </div>
  );
}
