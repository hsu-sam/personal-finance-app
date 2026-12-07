import User from "../models/userModel.js";
import { getBalance } from "../services/balanceService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";

export const getMe = catchAsync(async (req, res) => {
  const balance = await getBalance(req.user._id);

  res.status(200).json({
    status: "success",
    data: { user: { ...req.user.toJSON(), balance } },
  });
});

const optionalBoolean = (value: unknown, name: string): boolean | undefined => {
  if (value === undefined) return undefined;
  if (typeof value !== "boolean") {
    throw new AppError(`${name} must be true or false`, 400);
  }
  return value;
};

/**
 * Reminder channels. A WhatsApp number is only kept when the user gives one;
 * turning WhatsApp on needs a number, saved now or before.
 */
export const updateNotifications = catchAsync(async (req, res) => {
  const body = (req.body ?? {}) as {
    email?: unknown;
    whatsapp?: { enabled?: unknown; phone?: unknown };
  };
  const email = optionalBoolean(body.email, "email");
  const enabled = optionalBoolean(body.whatsapp?.enabled, "whatsapp.enabled");
  const phone = body.whatsapp?.phone;
  if (phone !== undefined && phone !== null && typeof phone !== "string") {
    throw new AppError("whatsapp.phone must be text", 400);
  }

  const current = req.user.notifications.whatsapp;
  const nextPhone = phone === undefined ? current.phone : phone || undefined;
  if ((enabled ?? current.enabled) && !nextPhone) {
    throw new AppError(
      "Add a WhatsApp number to turn WhatsApp reminders on",
      400,
    );
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        ...(email !== undefined && { "notifications.email": email }),
        ...(enabled !== undefined && {
          "notifications.whatsapp.enabled": enabled,
        }),
        ...(phone && { "notifications.whatsapp.phone": phone }),
      },
      ...(phone === null || phone === ""
        ? { $unset: { "notifications.whatsapp.phone": 1 } }
        : {}),
    },
    { returnDocument: "after", runValidators: true },
  ).orFail();

  res.status(200).json({ status: "success", data: { user } });
});
