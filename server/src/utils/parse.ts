import AppError from "./appError.js";
import { CURRENCIES, DEFAULT_CURRENCY, type Currency } from "./currency.js";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** A query parameter that must be 1, 2, 3…; `fallback` when it's missing. */
export const parsePositiveInt = (
  value: unknown,
  name: string,
  fallback: number,
): number => {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(`${name} must be a positive whole number`, 400);
  }
  return Number(value);
};

/** A "YYYY-MM-DD" calendar day, as UTC midnight. */
export const parseDay = (value: unknown, name: string): Date => {
  const day =
    typeof value === "string" && DATE_ONLY.test(value)
      ? new Date(`${value}T00:00:00Z`)
      : null;
  if (
    !day ||
    Number.isNaN(day.getTime()) ||
    day.toISOString().slice(0, 10) !== value
  ) {
    throw new AppError(
      `${name} must be a real day in the format YYYY-MM-DD`,
      400,
    );
  }
  return day;
};

/** One of `allowed`, or `fallback` when missing. */
export const parseOneOf = <T extends string>(
  value: unknown,
  allowed: readonly T[],
  name: string,
  fallback: T,
): T => {
  if (value === undefined) return fallback;
  if (!allowed.includes(value as T)) {
    throw new AppError(`${name} must be one of: ${allowed.join(", ")}`, 400);
  }
  return value as T;
};

export const parseCurrency = (value: unknown): Currency =>
  parseOneOf(value, CURRENCIES, "currency", DEFAULT_CURRENCY);
