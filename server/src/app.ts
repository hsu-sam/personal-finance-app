import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { protect } from "./controllers/authController.js";
import globalErrorHandler from "./controllers/errorController.js";
import { openapiDocument } from "./docs/openapi.js";
import budgetRouter from "./routes/budgetRoutes.js";
import potRouter from "./routes/potRoutes.js";
import recurringBillRouter from "./routes/recurringBillRoutes.js";
import transactionRouter from "./routes/transactionRoutes.js";
import userRouter from "./routes/userRoutes.js";
import AppError from "./utils/appError.js";

// Start express app
const app = express();

// Hosts like Render, Railway or Heroku put one proxy in front of the app.
// Without this, req.ip is the proxy's address, so the rate limiters would
// count every user as the same client. Not set locally, where there is no
// proxy and X-Forwarded-For could be spoofed.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());

// CLIENT_URL is used for email links; CORS_ORIGINS adds other allowed clients.
const allowedClientOrigins = [
  process.env.CLIENT_URL,
  ...(process.env.CORS_ORIGINS?.split(",").map((origin) => origin.trim()) ??
    []),
].filter((origin): origin is string => Boolean(origin));

app.use(cors({ origin: allowedClientOrigins, credentials: true }));

// Development logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// API docs. "/api-docs" is outside the "/api" rate limiter below: Express
// matches whole path segments, so "/api" doesn't cover "/api-docs".
app.get("/api-docs.json", (_req, res) => {
  res.json(openapiDocument);
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapiDocument, {
    customSiteTitle: "Personal Finance API",
    swaggerOptions: { persistAuthorization: true },
  }),
);

// Limit requests from same API
// Search-as-you-type and paging make many small requests.
const limiter = rateLimit({
  max: 1000,
  windowMs: 60 * 60 * 1000,
  message: "Too many requests from this IP, please try again in an hour!",
});
app.use("/api", limiter);

// Tighter limit where attackers would guess passwords or spam emails.
const authLimiter = rateLimit({
  limit: 10,
  windowMs: 15 * 60 * 1000,
  message: "Too many attempts, please try again in 15 minutes.",
});
app.use(
  [
    "/api/v1/users/login",
    "/api/v1/users/forgot-password",
    "/api/v1/users/resend-verification",
  ],
  authLimiter,
);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// 3) ROUTES
app.get("/", (req: Request, res: Response) => {
  res.send("Hello World!");
});

app.use("/api/v1/users", userRouter);
app.use("/api/v1/pots", protect, potRouter);
app.use("/api/v1/budgets", protect, budgetRouter);
app.use("/api/v1/transactions", protect, transactionRouter);
app.use("/api/v1/recurring-bills", protect, recurringBillRouter);

app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

export default app;
