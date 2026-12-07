import mongoose from "mongoose";
import Pot from "../models/potModels.js";
import { getBalance } from "../services/balanceService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import { addCents, parseAmount } from "../utils/money.js";

export const getAllPots = catchAsync(async (req, res) => {
  const pots = await Pot.find({ user: req.user._id });
  const total_saved = pots.reduce((sum, pot) => addCents(sum, pot.total), 0);

  res.status(200).json({
    status: "success",
    results: pots.length,
    data: { pots, total_saved },
  });
});

export const getPot = catchAsync(async (req, res) => {
  const pot = await Pot.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!pot) throw new AppError("No pot found with that ID", 404);

  res.status(200).json({ status: "success", data: { pot } });
});

export const createPot = catchAsync(async (req, res) => {
  const { name, target, theme } = req.body;
  const pot = await Pot.create({ user: req.user._id, name, target, theme });

  res.status(201).json({ status: "success", data: { pot } });
});

export const updatePot = catchAsync(async (req, res) => {
  const { name, target, theme } = req.body;
  const pot = await Pot.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { name, target, theme },
    { returnDocument: "after", runValidators: true },
  );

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

    const available = await getBalance(req.user._id, session);
    if (available < amount) {
      throw new AppError("Not enough balance to add that amount", 400);
    }

    pot.total = addCents(pot.total, amount);
    await pot.save({ session });

    return { pot, balance: addCents(available, -amount) };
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

    pot.total = addCents(pot.total, -amount);
    await pot.save({ session });

    return { pot, balance: await getBalance(req.user._id, session) };
  });

  res.status(200).json({ status: "success", data: result });
});

// The pot's total returns to the balance on its own: the balance is
// calculated from transactions minus pot totals.
export const deletePot = catchAsync(async (req, res) => {
  const pot = await Pot.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!pot) throw new AppError("No pot found with that ID", 404);

  res.status(204).json({ status: "success", data: null });
});
