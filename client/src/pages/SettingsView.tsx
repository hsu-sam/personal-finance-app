import clsx from "clsx";
import { useState } from "react";
import toast from "react-hot-toast";
import { useUser } from "../features/authentication/useUser";
import { useUpdateCurrency } from "../hooks/useCurrency";
import { useUpdateNotifications } from "../hooks/useNotifications";
import { getErrorMessage } from "../services/getErrorMessage";
import type { User } from "../types/usert";
import { Button } from "../ui/Button";
import { Dropdown } from "../ui/Dropdown";
import { CURRENCY_OPTIONS } from "../utils/money";

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-300">
      <span className="flex flex-col gap-50">
        <span className="text-preset-4-bold text-grey-900">{label}</span>
        <span className="text-preset-5 text-grey-500">{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        aria-hidden="true"
        className={clsx(
          "relative mt-50 h-6 w-11 shrink-0 rounded-full transition-colors",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-grey-900 peer-focus-visible:ring-offset-2",
          checked ? "bg-green" : "bg-grey-300",
        )}
      >
        <span
          className={clsx(
            "absolute top-0.5 size-5 rounded-full bg-white transition-transform",
            checked ? "translate-x-5.5" : "translate-x-0.5",
          )}
        />
      </span>
    </label>
  );
}

function NotificationSettings({ user }: { user: User }) {
  const [email, setEmail] = useState(user.notifications.email);
  const { mutate: save, isPending } = useUpdateNotifications();

  const isDirty = email !== user.notifications.email;

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    save(
      { email },
      {
        onSuccess: () => toast.success("Reminder settings saved."),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-300 rounded-xl bg-white p-300 md:p-400"
    >
      <div className="flex flex-col gap-100">
        <h2 className="text-preset-2">Renewal reminders</h2>
        <p className="text-preset-4 text-grey-500">
          We nudge you before each charge, on the days you pick for each
          subscription (7, 3 and 1 days before by default).
        </p>
      </div>

      <Toggle
        label="Email"
        description={`Sent to ${user.email}.`}
        checked={email}
        onChange={setEmail}
      />

      <Button
        type="submit"
        isLoading={isPending}
        disabled={isPending || !isDirty}
        className="self-start"
      >
        Save Changes
      </Button>
    </form>
  );
}

const currencyOptions = CURRENCY_OPTIONS.map(({ value, label }) => ({
  value,
  label,
}));

function CurrencySettings({ user }: { user: User }) {
  const [currency, setCurrency] = useState(user.currency);
  const { mutate: save, isPending } = useUpdateCurrency();

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    save(currency, {
      onSuccess: () => toast.success("Currency saved."),
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-300 rounded-xl bg-white p-300 md:p-400"
    >
      <div className="flex flex-col gap-100">
        <h2 className="text-preset-2">Currency</h2>
        <p className="text-preset-4 text-grey-500">
          Your Overview and combined totals are converted to this currency at
          the latest daily rate. Each amount you enter keeps the currency you
          entered it in.
        </p>
      </div>

      <Dropdown
        label="Show totals in"
        options={currencyOptions}
        value={currency}
        onChange={setCurrency}
      />

      <div className="flex flex-wrap items-center justify-between gap-200">
        <Button
          type="submit"
          isLoading={isPending}
          disabled={isPending || currency === user.currency}
        >
          Save Changes
        </Button>
        <a
          href="https://www.exchangerate-api.com"
          target="_blank"
          rel="noreferrer"
          className="text-preset-5 text-grey-500 underline hover:text-grey-900"
        >
          Rates By Exchange Rate API
        </a>
      </div>
    </form>
  );
}

export default function SettingsView() {
  const { user } = useUser();

  return (
    <div className="flex flex-col gap-400">
      <header>
        <h1 className="text-preset-1">Settings</h1>
      </header>

      <div className="flex max-w-160 flex-col gap-300">
        {user && <CurrencySettings key={`currency-${user._id}`} user={user} />}
        {user && <NotificationSettings key={user._id} user={user} />}

        {user && (
          <section className="flex flex-col gap-100 rounded-xl bg-white p-300 md:p-400">
            <h2 className="text-preset-2">Time zone</h2>
            <p className="text-preset-4 text-grey-500">
              <span className="text-grey-900">{user.timezone}</span>, taken from
              your browser when you log in. It decides your "today" for budgets,
              due dates and reminders.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
