import { Outlet } from "react-router";
import AuthBackgroundImage from "../assets/images/svgs/illustration-authentication.svg";
import logoLarge from "../assets/images/svgs/logo-large.svg";

export default function AuthLayout() {
  return (
    <div className=" flex items-center gap-0">
      <div
        className="h-screen w-full bg-cover bg-center bg-no-repeat max-w-140 m-250 p-500 rounded-xl flex flex-col justify-between "
        style={{ backgroundImage: `url(${AuthBackgroundImage})` }}
      >
        <img src={logoLarge} alt="Finance" width={121.45} />
        <div className="flex flex-col gap-500">
          <h1 className="text-preset-1 text-white">
            Keep track of your money and save for your future
          </h1>
          <p className="text-preset-4 text-white">
            Personal finance app puts you in control of your spending. Track
            transactions, set budgets, and add to savings pots easily.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center w-full">
        <Outlet />
      </div>
    </div>
  );
}
