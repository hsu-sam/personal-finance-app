/**
 * One-off: accounts used to store `balance`; it is now calculated from
 * transactions minus pot totals. For each account whose stored balance differs
 * from that calculation, add one "Balance adjustment" transaction for the
 * difference (left out of income, spending and budgets), so the balance the
 * user sees stays the same. Then remove the stored field.
 *
 * Run:  pnpm migrate:balance            (dry run by default)
 *       pnpm migrate:balance --apply
 */
import "dotenv/config";
import mongoose, { type Types } from "mongoose";
import Transaction from "../models/transactionModels.js";
import User from "../models/userModel.js";
import { getBalance } from "../services/balanceService.js";
import { connectDB } from "../utils/db.js";
import { roundCents } from "../utils/money.js";

const apply = process.argv.includes("--apply");
const log = (line: string) => process.stdout.write(`${line}\n`);

const migrate = async (): Promise<void> => {
  await connectDB();

  const users = await User.collection
    .find<{ _id: Types.ObjectId; email: string; balance: number }>(
      { balance: { $exists: true } },
      { projection: { email: 1, balance: 1 } },
    )
    .toArray();

  log(`${users.length} account(s) still store a balance.`);

  for (const user of users) {
    const calculated = await getBalance(user._id);
    const difference = roundCents(user.balance - calculated);
    log(
      `${user.email}: stored ${user.balance}, calculated ${calculated}, adjustment ${difference}`,
    );
    if (!apply) continue;

    await mongoose.connection.transaction(async (session) => {
      if (difference !== 0) {
        await Transaction.create(
          [
            {
              user: user._id,
              name: "Balance adjustment",
              category: "General",
              amount: difference,
              date: new Date(),
              excludeFromStats: true,
            },
          ],
          { session },
        );
      }
      await User.collection.updateOne(
        { _id: user._id },
        { $unset: { balance: "" } },
        { session },
      );
    });
  }

  log(apply ? "Done." : "Dry run: nothing changed. Re-run with --apply.");
};

migrate()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
