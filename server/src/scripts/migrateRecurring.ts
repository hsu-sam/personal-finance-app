/**
 * One-off: recurring bills used to be worked out from transactions marked
 * `recurring`. Now they are stored items. For each vendor with recurring
 * transactions not yet linked to an item, create a monthly item from the
 * newest one (a subscription for money out, income for money in) and link
 * all of that vendor's recurring transactions to it.
 *
 * The next due date is the first one from today on, keeping the vendor's day
 * of the month: old sample data shouldn't show years of overdue bills.
 *
 * Run:  pnpm migrate:recurring            (dry run by default)
 *       pnpm migrate:recurring --apply
 */
import "dotenv/config";
import mongoose, { type Types } from "mongoose";
import Recurring from "../models/recurringModels.js";
import Transaction, {
  type TransactionCategory,
} from "../models/transactionModels.js";
import User from "../models/userModel.js";
import { calendarDay, today as todayIn } from "../services/clock.js";
import { advance, rollForward } from "../services/recurringSchedule.js";
import { connectDB } from "../utils/db.js";

const apply = process.argv.includes("--apply");
const log = (line: string) => process.stdout.write(`${line}\n`);

type RecurringTransaction = {
  _id: Types.ObjectId;
  name: string;
  avatar?: string;
  category: TransactionCategory;
  amount: number;
  date: Date;
};

const migrate = async (): Promise<void> => {
  await connectDB();

  const users = await User.find().select("email timezone");
  for (const user of users) {
    const transactions = await Transaction.find({
      user: user._id,
      recurring: true,
      recurringItem: { $exists: false },
    })
      .sort({ date: -1 })
      .lean<RecurringTransaction[]>();
    if (transactions.length === 0) continue;

    const byVendor = new Map<string, RecurringTransaction[]>();
    for (const transaction of transactions) {
      const key = transaction.name.trim().toLowerCase();
      byVendor.set(key, [...(byVendor.get(key) ?? []), transaction]);
    }

    const today = todayIn(user.timezone);
    log(`${user.email}: ${byVendor.size} vendor(s)`);

    for (const [, [latest, ...older]] of byVendor) {
      const lastPaid = calendarDay(latest.date, "UTC");
      const nextDue = rollForward(
        advance(lastPaid, "monthly", lastPaid),
        "monthly",
        lastPaid,
        today,
      );
      const amount = Math.abs(latest.amount);
      log(
        `  ${latest.name}: ${amount} monthly on day ${lastPaid.getUTCDate()}, next due ${nextDue.toISOString().slice(0, 10)}, ${older.length + 1} payment(s)`,
      );
      if (!apply) continue;

      await mongoose.connection.transaction(async (session) => {
        const existing = await Recurring.findOne({
          user: user._id,
          name: latest.name,
        })
          .collation({ locale: "en", strength: 2 })
          .session(session);
        const item =
          existing ??
          (
            await Recurring.create(
              [
                {
                  user: user._id,
                  kind: latest.amount < 0 ? "subscription" : "income",
                  name: latest.name,
                  avatar: latest.avatar,
                  category: latest.category,
                  cycle: "monthly",
                  anchor: lastPaid,
                  nextDue,
                  lastPaidAt: lastPaid,
                  amount,
                  prices: [{ amount, from: lastPaid }],
                },
              ],
              { session },
            )
          )[0];

        await Transaction.updateMany(
          { _id: { $in: [latest, ...older].map((t) => t._id) } },
          { recurringItem: item._id },
          { session },
        );
      });
    }
  }

  log(apply ? "Done." : "Dry run: nothing changed. Re-run with --apply.");
};

migrate()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
