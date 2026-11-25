import mongoose from "mongoose";
import Pot from "../models/potModels.js";
import User from "../models/userModel.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";

// Sums are rounded to cents so repeated float additions don't drift.
const addCents = (a: number, b: number): number =>
  Math.round((a + b) * 100) / 100;

const parseAmount = (amount: unknown): number => {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new AppError("Amount must be a number", 400);
  }

  const cents = Math.round(amount * 100) / 100;
  if (cents <= 0) throw new AppError("Amount must be at least 0.01", 400);

  return cents;
};

export const getAllPots = catchAsync(async (req, res) => {
  const pots = await Pot.find({ user: req.user._id }).select("-__v");

  res.status(200).json({
    status: "success",
    results: pots.length,
    data: { pots },
  });
});

export const getPot = catchAsync(async (req, res) => {
  const pot = await Pot.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).select("-__v");

  if (!pot) throw new AppError("No pot found with that ID", 404);

  res.status(200).json({ status: "success", data: { pot } });
});

export const createPot = catchAsync(async (req, res) => {
  const { name, target, theme } = req.body;
  const pot = await Pot.create({ user: req.user._id, name, target, theme });

  res.status(201).json({ status: "success", data: { pot } });
});

// `total` only changes through deposit/withdraw, so it is not editable here.
export const updatePot = catchAsync(async (req, res) => {
  const { name, target, theme } = req.body;
  const pot = await Pot.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { name, target, theme },
    { returnDocument: "after", runValidators: true },
  ).select("-__v");

  if (!pot) throw new AppError("No pot found with that ID", 404);

  res.status(200).json({ status: "success", data: { pot } });
});

export const depositToPot = catchAsync(async (req, res) => {
  const amount = parseAmount(req.body.amount);

  const result = await mongoose.connection.transaction(async (session) => {
    const pot = await Pot.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).session(session);
    if (!pot) throw new AppError("No pot found with that ID", 404);

    const user = await User.findById(req.user._id)
      .select("balance")
      .session(session)
      .orFail();
    if (user.balance < amount) {
      throw new AppError("Not enough balance to add that amount", 400);
    }

    const balance = addCents(user.balance, -amount);
    pot.total = addCents(pot.total, amount);

    await pot.save({ session });
    await User.updateOne({ _id: user._id }, { balance }, { session });

    return { pot, balance };
  });

  res.status(200).json({ status: "success", data: result });
});

export const withdrawFromPot = catchAsync(async (req, res) => {
  const amount = parseAmount(req.body.amount);

  const result = await mongoose.connection.transaction(async (session) => {
    const pot = await Pot.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).session(session);
    if (!pot) throw new AppError("No pot found with that ID", 404);
    if (pot.total < amount) {
      throw new AppError("Cannot withdraw more than the pot holds", 400);
    }

    const user = await User.findById(req.user._id)
      .select("balance")
      .session(session)
      .orFail();

    const balance = addCents(user.balance, amount);
    pot.total = addCents(pot.total, -amount);

    await pot.save({ session });
    await User.updateOne({ _id: user._id }, { balance }, { session });

    return { pot, balance };
  });

  res.status(200).json({ status: "success", data: result });
});

// Deleting a pot returns everything in it to the balance.
export const deletePot = catchAsync(async (req, res) => {
  await mongoose.connection.transaction(async (session) => {
    const pot = await Pot.findOneAndDelete(
      { _id: req.params.id, user: req.user._id },
      { session },
    );
    if (!pot) throw new AppError("No pot found with that ID", 404);

    const user = await User.findById(req.user._id)
      .select("balance")
      .session(session)
      .orFail();

    await User.updateOne(
      { _id: user._id },
      { balance: addCents(user.balance, pot.total) },
      { session },
    );
  });

  res.status(204).json({ status: "success", data: null });
});
