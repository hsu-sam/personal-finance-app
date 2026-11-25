import type { RequestHandler } from "express";

export const getMe: RequestHandler = (req, res) => {
  res.status(200).json({ status: "success", data: { user: req.user } });
};
