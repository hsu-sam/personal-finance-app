import AppError from "./appError.js";

// Sums are rounded to cents so repeated float additions don't drift.
export const roundCents = (amount: number): number =>
  Math.round(amount * 100) / 100;

export const addCents = (a: number, b: number): number => roundCents(a + b);

/** A positive amount from a request body, rounded to cents. */
export const parseAmount = (amount: unknown): number => {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new AppError("Amount must be a number", 400);
  }

  const cents = roundCents(amount);
  if (cents <= 0) throw new AppError("Amount must be at least 0.01", 400);

  return cents;
};
