import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import AppError from "../utils/appError.js";

type HttpError = Error & {
  statusCode?: number;
  status?: "fail" | "error";
  isOperational?: boolean;
  code?: number;
  // Set by express.json (body-parser) on client errors such as bad JSON.
  expose?: boolean;
};

type DuplicateKeyError = HttpError & {
  code: 11000;
  keyValue: Record<string, unknown>;
};

const handleCastErrorDB = (err: mongoose.Error.CastError): AppError => {
  return new AppError(`Invalid ${err.path}: ${String(err.value)}.`, 400);
};

const handleDuplicateFieldsDB = (err: DuplicateKeyError): AppError => {
  // Compound indexes lead with `user`; the field worth reporting comes last.
  const [field, value] = Object.entries(err.keyValue).at(-1) as [
    string,
    unknown,
  ];
  return new AppError(
    `This ${field} (${String(value)}) is already in use. Please choose another.`,
    409,
  );
};

const handleValidationErrorDB = (
  err: mongoose.Error.ValidationError,
): AppError => {
  const errors = Object.values(err.errors).map((error) => error.message);
  return new AppError(`Invalid input data. ${errors.join(". ")}`, 400);
};

const handleJWTError = () =>
  new AppError("Invalid token. Please log in again!", 401);

const handleJWTExpiredError = () =>
  new AppError("Your token has expired! Please log in again.", 401);

const handleBodyParserError = (err: HttpError): AppError =>
  new AppError(
    err.statusCode === 413
      ? "Request body is too large"
      : "Request body is not valid JSON",
    err.statusCode ?? 400,
  );

/** Turns known library errors into AppErrors; anything else passes through. */
const toKnownError = (err: HttpError): HttpError => {
  if (err instanceof mongoose.Error.CastError) return handleCastErrorDB(err);
  if (err.code === 11000) {
    return handleDuplicateFieldsDB(err as DuplicateKeyError);
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return handleValidationErrorDB(err);
  }
  if (err.name === "JsonWebTokenError") return handleJWTError();
  if (err.name === "TokenExpiredError") return handleJWTExpiredError();
  if (err.expose && (err.statusCode ?? 500) < 500) {
    return handleBodyParserError(err);
  }
  return err;
};

// Express only treats a middleware as an error handler when it declares all
// four parameters, so `_next` must stay even though it is unused.
const globalErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const original = error as HttpError;
  const err = toKnownError(original);
  const isDev = process.env.NODE_ENV === "development";

  if (!err.isOperational) {
    console.error("ERROR 💥", original);
  }

  // Status and message are the same in every environment, so the client
  // behaves identically in dev and production. Dev only adds debugging detail.
  const statusCode = err.isOperational ? (err.statusCode ?? 500) : 500;
  const message =
    err.isOperational || isDev ? err.message : "Something went very wrong!";

  res.status(statusCode).json({
    status: statusCode < 500 ? "fail" : "error",
    message,
    ...(isDev && { stack: original.stack, error: original }),
  });
};

export default globalErrorHandler;
