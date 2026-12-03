import { NavLink, useNavigate } from "react-router";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { Icon } from "@iconify/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, type SignupFormData } from "../../schemas/authSchemas";
import { useSignup } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../services/getErrorMessage";

export default function SignupForm() {
  const navigate = useNavigate();
  const { mutate: signup, isPending } = useSignup();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data: SignupFormData) => {
    signup(data, {
      onSuccess: ({ message }) => {
        navigate("/login", { replace: true });
        toast.success(message);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  };

  return (
    <div className="bg-white rounded-xl flex flex-col gap-400 p-400 min-w-85.75 w-140">
      <h1 className="text-preset-1">Sign Up</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-400">
        <div className="flex flex-col gap-200">
          <Input
            label="Name"
            type="text"
            {...register("name")}
            error={errors.name?.message}
          />
          <Input
            label="Email"
            type="email"
            {...register("email")}
            error={errors.email?.message}
          />
          <Input
            label="Create Password"
            type="password"
            description="Passwords must be at least 8 characters"
            {...register("password")}
            error={errors.password?.message}
            endIcon={<Icon icon="local:show-password" className="text-sm" />}
          />
          <Input
            label="Confirm Password"
            type="password"
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
            endIcon={<Icon icon="local:show-password" className="text-sm" />}
          />
        </div>
        <Button className="w-full" type="submit" isLoading={isPending}>
          Create Account
        </Button>
      </form>

      <p className="text-preset-4 text-grey-500 justify-center flex items-center gap-100">
        Already have an account?
        <NavLink to="/login" className="text-grey-900">
          Login
        </NavLink>
      </p>
    </div>
  );
}
