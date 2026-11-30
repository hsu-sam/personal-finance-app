import type { UserDocument } from "../models/userModel.js";

declare global {
  namespace Express {
    interface Request {
      // Set by `protect` on every protected route.
      user: UserDocument;
    }
  }
}

export {};
