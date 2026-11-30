import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

async function connectDB(): Promise<void> {
  const database = process.env.DATABASE;
  const password = process.env.DATABASE_PASSWORD;

  if (!database) throw new Error("DATABASE is not set in the environment");
  if (!password)
    throw new Error("DATABASE_PASSWORD is not set in the environment");

  const uri = database.replace("<PASSWORD>", encodeURIComponent(password));

  await mongoose.connect(uri);
  console.log("MongoDB connected");
}

const REQUIRED_ENV = [
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "JWT_COOKIES_EXPIRES_IN",
  "CLIENT_URL",
  "EMAIL_FROM",
];

// utils/email.ts sends through SendGrid in production and the EMAIL_* inbox
// everywhere else.
const MAIL_ENV =
  process.env.NODE_ENV === "production"
    ? ["SENDGRID_SERVER", "SENDGRID_USERNAME", "SENDGRID_PASSWORD"]
    : ["EMAIL_HOST", "EMAIL_PORT", "EMAIL_USERNAME", "EMAIL_PASSWORD"];

const COOKIE_SAME_SITE_VALUES = ["lax", "strict", "none"];

function checkEnv(): void {
  const missing = [...REQUIRED_ENV, ...MAIL_ENV].filter(
    (key) => !process.env[key],
  );
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  const sameSite = process.env.COOKIE_SAME_SITE;
  if (sameSite && !COOKIE_SAME_SITE_VALUES.includes(sameSite)) {
    throw new Error(
      `COOKIE_SAME_SITE must be one of: ${COOKIE_SAME_SITE_VALUES.join(", ")}`,
    );
  }
}

async function startServer(): Promise<void> {
  checkEnv();

  await connectDB();

  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  if (!Number.isInteger(port) || port < 1) {
    throw new Error("PORT must be a positive integer");
  }

  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
