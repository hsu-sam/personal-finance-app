import type { ErrorRequestHandler, Response } from "express";
import mongoose from "mongoose";
import AppError from "../utils/appError.js";

type HttpError = Error & {
  statusCode?: number;
  status?: "fail" | "error";
  isOperational?: boolean;
  code?: number;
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
    `Duplicate value "${String(value)}" for field "${field}". Please use another value!`,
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

const sendErrorDev = (err: HttpError, res: Response): void => {
  res.status(err.statusCode ?? 500).json({
    status: err.status ?? "error",
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProd = (err: HttpError, res: Response): void => {
  if (err.isOperational) {
    res.status(err.statusCode ?? 500).json({
      status: err.status ?? "error",
      message: err.message,
    });
  } else {
    console.error("ERROR 💥", err);

    res.status(500).json({
      status: "error",
      message: "Something went very wrong!",
    });
  }
};

// Express only treats a middleware as an error handler when it declares all
// four parameters, so `_next` must stay even though it is unused.
const globalErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const err = error as HttpError;

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
    return;
  }

  let handledError: HttpError = err;

  if (err instanceof mongoose.Error.CastError) {
    handledError = handleCastErrorDB(err);
  } else if (err.code === 11000) {
    handledError = handleDuplicateFieldsDB(err as DuplicateKeyError);
  } else if (err instanceof mongoose.Error.ValidationError) {
    handledError = handleValidationErrorDB(err);
  } else if (err.name === "JsonWebTokenError") {
    handledError = handleJWTError();
  } else if (err.name === "TokenExpiredError") {
    handledError = handleJWTExpiredError();
  }

  sendErrorProd(handledError, res);
};

export default globalErrorHandler;
