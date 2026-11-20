import { Outlet } from "react-router";

export default function AuthLayout() {
  return (
    <div>
      <div>This is Auth Image</div>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
