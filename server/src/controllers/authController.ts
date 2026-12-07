import type { CookieOptions, RequestHandler, Response } from "express";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import User, { hashToken, type UserDocument } from "../models/userModel.js";
import { DEFAULT_TIMEZONE, isValidTimezone } from "../services/clock.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import {
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from "../utils/email.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const sendInBackground = (email: Promise<void>, kind: string): void => {
  email.catch((error: unknown) => {
    console.error(`${kind} email failed:`, error);
  });
};

// server.ts checks these are set before the app starts.
const JWT_SECRET = process.env.JWT_SECRET as string;

// "lax" when the client and API share a site (e.g. app.example.com and
// api.example.com). Set COOKIE_SAME_SITE=none when they are on different
// domains, or browsers won't send the cookie. "none" requires HTTPS, so it
// forces `secure`. server.ts validates the value at startup.
const sameSite = (process.env.COOKIE_SAME_SITE || "lax") as
  "lax" | "strict" | "none";

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production" || sameSite === "none",
  sameSite,
  path: "/",
});

const requireString = (value: unknown, field: string): string => {
  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(`Please provide your ${field}`, 400);
  }
  return value;
};

// The browser sends its IANA timezone; anything else falls back to UTC rather
// than failing sign-up or login.
const parseTimezone = (value: unknown): string | undefined =>
  typeof value === "string" && isValidTimezone(value) ? value : undefined;

const signToken = (id: string): string =>
  jwt.sign({ id }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });

const createSendToken = (
  user: UserDocument,
  statusCode: number,
  res: Response,
): void => {
  const token = signToken(user.id);

  res.cookie("jwt", token, {
    ...cookieOptions(),
    maxAge: Number(process.env.JWT_COOKIES_EXPIRES_IN) * MS_PER_DAY,
  });

  res.status(statusCode).json({
    status: "success",
    token,
    data: { user },
  });
};

export const signup = catchAsync(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  const timezone = parseTimezone(req.body.timezone) ?? DEFAULT_TIMEZONE;

  // Only these fields: isVerified must not come from the client.
  const user = new User({ name, email, password, confirmPassword, timezone });
  const token = user.createEmailVerificationToken();
  await user.save();

  try {
    await sendVerificationEmail(
      user,
      `${process.env.CLIENT_URL}/verify-email/${token}`,
    );
  } catch (error) {
    console.error("Verification email failed:", error);

    await User.deleteOne({ _id: user._id });
    throw new AppError(
      "We couldn't send the verification email. Please try again later.",
      500,
    );
  }

  res.status(201).json({
    status: "success",
    message: "Account created. Check your email to verify your address.",
  });
});

export const verifyEmail = catchAsync(async (req, res) => {
  const user = await User.findOne({
    emailVerificationToken: hashToken(requireString(req.params.token, "token")),
    emailVerificationExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError("Verification link is invalid or has expired", 400);
  }

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  sendInBackground(sendWelcomeEmail(user), "Welcome");
  createSendToken(user, 200, res);
});

export const resendVerification = catchAsync(async (req, res) => {
  const email = requireString(req.body.email, "email");
  const user = await User.findOne({ email, isVerified: false });

  if (user) {
    const token = user.createEmailVerificationToken();
    await user.save({ validateBeforeSave: false });
    await sendVerificationEmail(
      user,
      `${process.env.CLIENT_URL}/verify-email/${token}`,
    );
  }

  // Same answer either way, so this can't be used to probe for accounts.
  res.status(200).json({
    status: "success",
    message:
      "If that email belongs to an unverified account, a new link is on its way.",
  });
});

export const login = catchAsync(async (req, res) => {
  const email = requireString(req.body.email, "email");
  const password = requireString(req.body.password, "password");

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.correctPassword(password))) {
    throw new AppError("Incorrect email or password", 401);
  }

  if (!user.isVerified) {
    throw new AppError("Please verify your email before logging in", 403);
  }

  // Keeps "today" right after the user travels or moves.
  const timezone = parseTimezone(req.body.timezone);
  if (timezone && timezone !== user.timezone) {
    user.timezone = timezone;
    await User.updateOne({ _id: user._id }, { timezone });
  }

  createSendToken(user, 200, res);
});

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie("jwt", cookieOptions());
  res.status(200).json({ status: "success" });
};

export const protect = catchAsync(async (req, _res, next) => {
  const { authorization } = req.headers;
  let token: string | undefined;

  if (authorization?.startsWith("Bearer ")) {
    token = authorization.slice("Bearer ".length);
  } else if (typeof req.cookies.jwt === "string") {
    token = req.cookies.jwt;
  }

  if (!token) {
    throw new AppError(
      "You are not logged in. Please log in to continue.",
      401,
    );
  }

  const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload & {
    id: string;
    iat: number;
  };

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("The user for this token no longer exists.", 401);
  }

  if (user.changedPasswordAfter(decoded.iat)) {
    throw new AppError("Password was changed. Please log in again.", 401);
  }

  if (!user.isVerified) {
    throw new AppError("Please verify your email to continue", 403);
  }

  req.user = user;
  next();
});

export const forgotPassword = catchAsync(async (req, res) => {
  const email = requireString(req.body.email, "email");
  const user = await User.findOne({ email });

  if (user) {
    const token = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    try {
      await sendPasswordResetEmail(
        user,
        `${process.env.CLIENT_URL}/reset-password/${token}`,
      );
    } catch (error) {
      console.error("Password reset email failed:", error);
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new AppError(
        "We couldn't send the reset email. Please try again later.",
        500,
      );
    }
  }

  res.status(200).json({
    status: "success",
    message: "If that email has an account, a reset link is on its way.",
  });
});

export const resetPassword = catchAsync(async (req, res) => {
  const user = await User.findOne({
    passwordResetToken: hashToken(requireString(req.params.token, "token")),
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError("Reset link is invalid or has expired", 400);
  }

  user.password = req.body.password;
  user.confirmPassword = req.body.confirmPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.isVerified = true;
  await user.save();

  sendInBackground(sendPasswordChangedEmail(user), "Password changed");
  createSendToken(user, 200, res);
});

export const updatePassword = catchAsync(async (req, res) => {
  const currentPassword = requireString(
    req.body.currentPassword,
    "current password",
  );

  const user = await User.findById(req.user._id).select("+password").orFail();

  if (!(await user.correctPassword(currentPassword))) {
    throw new AppError("Your current password is wrong", 401);
  }

  user.password = req.body.password;
  user.confirmPassword = req.body.confirmPassword;
  await user.save();

  sendInBackground(sendPasswordChangedEmail(user), "Password changed");
  createSendToken(user, 200, res);
});
