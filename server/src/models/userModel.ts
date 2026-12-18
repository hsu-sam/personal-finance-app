import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose, { type HydratedDocument, type Model } from "mongoose";
import validator from "validator";
import { DEFAULT_TIMEZONE, isValidTimezone } from "../services/clock.js";
import { currencyField, type Currency } from "../utils/currency.js";

const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 10 * 60 * 1000;

export interface IUser {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  timezone: string;
  /** What the Overview and combined totals are shown in. */
  currency: Currency;
  notifications: { email: boolean };
  isVerified: boolean;
  passwordChangedAt?: Date;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
}

interface IUserMethods {
  correctPassword(candidate: string): Promise<boolean>;
  changedPasswordAfter(jwtIssuedAt: number): boolean;
  createEmailVerificationToken(): string;
  createPasswordResetToken(): string;
}

type UserModel = Model<IUser, object, IUserMethods>;

export type UserDocument = HydratedDocument<IUser, IUserMethods>;

export const hashToken = (token: string): string =>
  crypto.createHash("sha256").update(token).digest("hex");

const userSchema = new mongoose.Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      minLength: 3,
      maxLength: 20,
      trim: true,
      required: [true, "Name is required"],
    },
    email: {
      type: String,
      required: [true, "Please provide your email"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please enter your password"],
      minLength: 8,
      select: false,
    },
    confirmPassword: {
      type: String,
      required: [true, "Please confirm your password"],
      validate: {
        validator: function (this: UserDocument, val: string) {
          return val === this.password;
        },
        message: "Passwords do not match",
      },
    },
    // IANA name sent by the browser, e.g. "Africa/Lagos". Decides the user's
    // "today" for budgets, due dates and reminders.
    timezone: {
      type: String,
      default: DEFAULT_TIMEZONE,
      validate: [isValidTimezone, "{VALUE} is not a valid timezone"],
    },
    currency: currencyField,
    notifications: {
      email: { type: Boolean, default: true },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    passwordChangedAt: Date,
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  {
    toJSON: {
      // Login selects the password hash; it must never leave the server.
      transform(_doc, ret) {
        const user = ret as Partial<IUser> & { __v?: number };
        delete user.password;
        delete user.confirmPassword;
        delete user.__v;
        // Older accounts stored a balance; it is now calculated per request.
        delete (user as { balance?: number }).balance;
        // Accounts that tried WhatsApp reminders before they were removed.
        delete (user.notifications as { whatsapp?: unknown } | undefined)
          ?.whatsapp;
        return user;
      },
    },
  },
);

// Validation runs before this hook, so confirmPassword has already been
// checked against the plain-text password and can be dropped.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
  this.confirmPassword = undefined;

  // Back-dated by a second: the JWT issued right after saving can carry an
  // `iat` that rounds down to before this write.
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

userSchema.methods.correctPassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.changedPasswordAfter = function (jwtIssuedAt: number) {
  if (!this.passwordChangedAt) return false;
  return this.passwordChangedAt.getTime() / 1000 > jwtIssuedAt;
};

userSchema.methods.createEmailVerificationToken = function () {
  const token = crypto.randomBytes(32).toString("hex");
  this.emailVerificationToken = hashToken(token);
  this.emailVerificationExpires = new Date(
    Date.now() + EMAIL_VERIFICATION_TTL_MS,
  );
  return token;
};

userSchema.methods.createPasswordResetToken = function () {
  const token = crypto.randomBytes(32).toString("hex");
  this.passwordResetToken = hashToken(token);
  this.passwordResetExpires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
  return token;
};

const User = mongoose.model<IUser, UserModel>("User", userSchema);

export default User;
