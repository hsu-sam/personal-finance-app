import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const database = process.env.DATABASE;
  const password = process.env.DATABASE_PASSWORD;

  if (!database) throw new Error("DATABASE is not set in the environment");
  if (!password)
    throw new Error("DATABASE_PASSWORD is not set in the environment");

  const uri = database.replace("<PASSWORD>", encodeURIComponent(password));

  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
