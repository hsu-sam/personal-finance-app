import mongoose, { Schema, type Types } from "mongoose";

export const REMINDER_CHANNELS = ["email"] as const;
export type ReminderChannel = (typeof REMINDER_CHANNELS)[number];

/**
 * One reminder sent (or being sent) for one charge on one channel. The unique
 * index is what stops a re-run, or two runs at once, from sending it twice.
 */
export interface IReminderLog {
  user: Types.ObjectId;
  item: Types.ObjectId;
  dueDate: Date;
  daysBefore: number;
  channel: ReminderChannel;
  sentAt: Date;
}

const reminderLogSchema = new mongoose.Schema<IReminderLog>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  item: { type: Schema.Types.ObjectId, ref: "Recurring", required: true },
  dueDate: { type: Date, required: true },
  daysBefore: { type: Number, required: true },
  channel: { type: String, enum: REMINDER_CHANNELS, required: true },
  sentAt: { type: Date, default: Date.now },
});

reminderLogSchema.index(
  { item: 1, dueDate: 1, daysBefore: 1, channel: 1 },
  { unique: true },
);
// Only needed until the charge has passed; a year keeps it for support.
reminderLogSchema.index({ sentAt: 1 }, { expireAfterSeconds: 366 * 86400 });

const ReminderLog = mongoose.model<IReminderLog>(
  "ReminderLog",
  reminderLogSchema,
);

export default ReminderLog;
