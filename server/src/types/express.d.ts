import type { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      requestTime?: string;
      // Set by the auth middleware on every protected route.
      user: { _id: Types.ObjectId };
    }
  }
}

export {};
