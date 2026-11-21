import { NavLink } from "react-router";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { Icon } from "@iconify/react";

export default function SignupForm() {
  return (
    <div className="bg-white rounded-xl flex flex-col gap-400 p-400 min-w-85.75 w-140">
      <h1 className="text-preset-1">Sign Up</h1>

      <form action="" className="flex flex-col gap-400">
        <div className="flex flex-col gap-200">
          <Input label="Name" type="text" />
          <Input label="Email" type="email" />
          <Input
            label="Create Password"
            type="password"
            description="Passwords must be at least 8 characters"
            endIcon={<Icon icon="local:show-password" className="text-sm" />}
          />
        </div>
        <Button className="w-full">Create Account</Button>
      </form>

      <p className="text-preset-4 text-grey-500 justify-center flex items-center gap-100">
        Need to create an account?
        <NavLink to="/login" className="text-grey-900">
          Login
        </NavLink>
      </p>
    </div>
  );
}
