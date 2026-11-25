import express, { Request, Response } from "express";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import globalErrorHandler from "./controllers/errorController.js";
import AppError from "./utils/appError.js";

// Start express app
const app = express();

// Development logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Test middleware
app.use((req, _res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

// Limit requests from same API
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: "Too many requests from this IP, please try again in an hour!",
});
app.use("/api", limiter);

app.use(express.json({ limit: "10kb" }));

// 3) ROUTES
app.get("/", (req: Request, res: Response) => {
  res.send("Hello World!");
});

app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

export default app;
