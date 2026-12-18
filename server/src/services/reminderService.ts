import { mongo, Types } from "mongoose";
import Recurring, {
  type RecurringDocument,
} from "../models/recurringModels.js";
import ReminderLog from "../models/reminderLogModel.js";
import User from "../models/userModel.js";
import { formatMoney, type Currency } from "../utils/currency.js";
import { sendReminderEmail } from "../utils/email.js";
import { addDays, daysBetween, localHour, today } from "./clock.js";
import { priceOn } from "./recurringSchedule.js";

/** Reminders go out from this local hour, so nobody is woken at 3 am. */
export const SEND_FROM_HOUR = 8;
// reminderDays allows up to 30; a day either side covers every timezone.
const LOOKAHEAD_DAYS = 31;
const RUN_EVERY_MS = 60 * 60 * 1000;

/** One upcoming charge to remind a user about. */
export type Reminder = {
  item: Types.ObjectId;
  name: string;
  amount: number;
  currency: Currency;
  dueDate: Date;
  daysBefore: number;
  /** The charge is the first one after a free trial. */
  trialEnds: boolean;
};

export type ReminderRunResult = {
  now: Date;
  /** Users with a reminder due today. */
  users: number;
  /** Users for whom it's still before SEND_FROM_HOUR. */
  notYet: number;
  sent: number;
  /** Retried on the next run. */
  failed: number;
};

// Due dates are calendar days stored as UTC midnight.
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const formatWhen = (daysBefore: number) => {
  if (daysBefore === 0) return "today";
  if (daysBefore === 1) return "tomorrow";
  return `in ${daysBefore} days`;
};

/**
 * The reminder an item needs on `day`, if any: a trial's end, or the next
 * charge, when it is one of the item's reminder days away.
 */
export const reminderFor = (
  item: RecurringDocument,
  day: Date,
): Reminder | null => {
  const trialEnds = Boolean(item.trialEndsAt && day < item.trialEndsAt);
  const dueDate = trialEnds ? item.trialEndsAt! : item.nextDue;
  const daysBefore = daysBetween(day, dueDate);
  if (!item.reminderDays.includes(daysBefore)) return null;

  return {
    item: item._id,
    name: item.name,
    amount: priceOn(item, dueDate),
    currency: item.currency,
    dueDate,
    daysBefore,
    trialEnds,
  };
};

const logKey = (user: Types.ObjectId, reminder: Reminder) => ({
  user,
  item: reminder.item,
  dueDate: reminder.dueDate,
  daysBefore: reminder.daysBefore,
  channel: "email" as const,
});

/**
 * Claims reminders by inserting their log entries first. The unique index
 * rejects ones already sent or being sent by another run; the rest are ours.
 */
const claim = async (
  user: Types.ObjectId,
  reminders: Reminder[],
): Promise<Reminder[]> => {
  try {
    await ReminderLog.insertMany(
      reminders.map((reminder) => logKey(user, reminder)),
      { ordered: false },
    );
    return reminders;
  } catch (error) {
    if (!(error instanceof mongo.MongoBulkWriteError)) throw error;
    const writeErrors = [error.writeErrors].flat();
    // Anything but "already claimed" is a real failure.
    if (writeErrors.some((writeError) => writeError.code !== 11000))
      throw error;
    const taken = new Set(writeErrors.map((writeError) => writeError.index));
    return reminders.filter((_reminder, index) => !taken.has(index));
  }
};

/** Gives back claims for an email that didn't go out, so the next run retries. */
const release = (user: Types.ObjectId, reminders: Reminder[]) =>
  ReminderLog.deleteMany({
    $or: reminders.map((reminder) => logKey(user, reminder)),
  });

/**
 * Emails today's renewal reminders: one email per user listing every charge
 * coming up. Safe to run as often as you like, as each reminder is sent once.
 */
export const sendDueReminders = async (
  now: Date = new Date(),
): Promise<ReminderRunResult> => {
  const result: ReminderRunResult = {
    now,
    users: 0,
    notYet: 0,
    sent: 0,
    failed: 0,
  };

  const utcDay = today("UTC", now);
  const window = {
    $gte: addDays(utcDay, -1),
    $lte: addDays(utcDay, LOOKAHEAD_DAYS),
  };
  const items = await Recurring.find({
    kind: "subscription",
    status: "active",
    "reminderDays.0": { $exists: true },
    $or: [{ nextDue: window }, { trialEndsAt: window }],
  });

  const itemsByUser = new Map<string, RecurringDocument[]>();
  for (const item of items) {
    const key = String(item.user);
    itemsByUser.set(key, [...(itemsByUser.get(key) ?? []), item]);
  }

  const users = await User.find({
    _id: { $in: [...itemsByUser.keys()] },
    isVerified: true,
    "notifications.email": true,
  });
  for (const user of users) {
    if (localHour(now, user.timezone) < SEND_FROM_HOUR) {
      result.notYet += 1;
      continue;
    }

    const day = today(user.timezone, now);
    const due = (itemsByUser.get(String(user._id)) ?? [])
      .map((item) => reminderFor(item, day))
      .filter((reminder): reminder is Reminder => reminder !== null)
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
    if (!due.length) continue;
    result.users += 1;

    const reminders = await claim(user._id, due);
    if (!reminders.length) continue;

    const items = reminders.map((reminder) => ({
      name: reminder.name,
      amount: formatMoney(reminder.amount, reminder.currency),
      when: formatWhen(reminder.daysBefore),
      date: dayFormat.format(reminder.dueDate),
      trialEnds: reminder.trialEnds,
    }));
    const [first] = items;
    const subject =
      items.length === 1
        ? `${first.name} ${first.trialEnds ? "trial ends" : "renews"} ${first.when}`
        : `${items.length} subscriptions renew soon`;

    try {
      await sendReminderEmail(user, subject, items);
      result.sent += reminders.length;
    } catch (error) {
      console.error(`Reminder email to user ${user._id} failed:`, error);
      await release(user._id, reminders);
      result.failed += reminders.length;
    }
  }

  return result;
};

/**
 * Runs the reminders now and then every hour, so each user gets theirs soon
 * after SEND_FROM_HOUR in their own timezone. Several server instances can
 * run it at once: the log stops a reminder going out twice.
 */
export const startReminderSchedule = (): NodeJS.Timeout => {
  const run = () => {
    sendDueReminders().catch((error: unknown) => {
      console.error("Reminder run failed:", error);
    });
  };
  run();
  return setInterval(run, RUN_EVERY_MS);
};
