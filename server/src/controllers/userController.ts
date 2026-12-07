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

/** Turns email renewal reminders on or off. */
export const updateNotifications = catchAsync(async (req, res) => {
  const body = (req.body ?? {}) as { email?: unknown };
  const email = optionalBoolean(body.email, "email");
  if (email === undefined) throw new AppError("email is required", 400);

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { "notifications.email": email } },
    { returnDocument: "after", runValidators: true },
  ).orFail();

  res.status(200).json({ status: "success", data: { user } });
});
