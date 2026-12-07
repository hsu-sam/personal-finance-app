import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import AppLayout from "./layouts/AppLayout";
import AuthLayout from "./layouts/AuthLayout";
import BudgetsView from "./pages/BudgetsView";
import HomeView from "./pages/HomeView";
import LoginView from "./pages/LoginView";
import PotsView from "./pages/PotsView";
import RecurringBillsView from "./pages/RecurringBillsView";
import SettingsView from "./pages/SettingsView";
import SignupView from "./pages/SignupView";
import TransactionView from "./pages/TransactionView";
import ProtectedRoute from "./ui/ProtectedRoute";
import ForgotPassword from "./pages/ForgotPasswordView";
import ResetPassword from "./pages/ResetPasswordView";
import VerifyEmail from "./features/authentication/VerifyEmail";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HomeView />} />
          <Route path="transactions" element={<TransactionView />} />
          <Route path="budgets" element={<BudgetsView />} />
          <Route path="pots" element={<PotsView />} />
          <Route path="recurring-bills" element={<RecurringBillsView />} />
          <Route path="settings" element={<SettingsView />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="login" element={<LoginView />} />
          <Route path="signup" element={<SignupView />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="verify-email/:token" element={<VerifyEmail />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
