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
] as const;

async function startServer(): Promise<void> {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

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
