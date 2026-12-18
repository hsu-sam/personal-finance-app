import mongoose from "mongoose";
import Pot from "../models/potModels.js";
import { getBalance } from "../services/balanceService.js";
import { convert, getRates, sumIn } from "../services/rateService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import { addCents, parseAmount } from "../utils/money.js";
import { parseCurrency } from "../utils/parse.js";

export const getAllPots = catchAsync(async (req, res) => {
  const pots = await Pot.find({ user: req.user._id });
  const { currency } = req.user;
  const rates = await getRates();
  const total_saved = sumIn(
    pots.map((pot) => ({ amount: pot.total, currency: pot.currency })),
    currency,
    rates,
  );

  res.status(200).json({
    status: "success",
    results: pots.length,
    data: {
      pots: pots.map((pot) => ({
        ...pot.toJSON(),
        // The total in the user's currency, for the Overview.
        displayTotal: convert(pot.total, pot.currency, currency, rates),
      })),
      currency,
      total_saved,
    },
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
  const { name, target, currency, theme } = req.body;
  const pot = await Pot.create({
    user: req.user._id,
    name,
    target,
    currency:
      currency === undefined ? req.user.currency : parseCurrency(currency),
    theme,
  });

  res.status(201).json({ status: "success", data: { pot } });
});

export const updatePot = catchAsync(async (req, res) => {
  const { name, target, theme } = req.body;
  const owned = { _id: req.params.id, user: req.user._id };
  const current = await Pot.findOne(owned);
  if (!current) throw new AppError("No pot found with that ID", 404);

  const currency =
    req.body.currency === undefined
      ? current.currency
      : parseCurrency(req.body.currency);
  // Money already saved would silently change value, so only an empty pot can
  // switch. Checked in the filter, in case a deposit lands at the same time.
  const pot = await Pot.findOneAndUpdate(
    { ...owned, ...(currency !== current.currency && { total: 0 }) },
    { name, target, currency, theme },
    { returnDocument: "after", runValidators: true },
  );

  if (!pot) {
    throw new AppError("Empty the pot before changing its currency", 400);
  }

  res.status(200).json({ status: "success", data: { pot } });
});

export const depositToPot = catchAsync(async (req, res) => {
  // In the pot's currency.
  const amount = parseAmount(req.body.amount);
  const { _id: userId, currency } = req.user;
  const rates = await getRates();

  const result = await mongoose.connection.transaction(async (session) => {
    const pot = await Pot.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).session(session);
    if (!pot) throw new AppError("No pot found with that ID", 404);

    const available = await getBalance(userId, pot.currency, rates, session);
    if (available < amount) {
      throw new AppError("Not enough balance to add that amount", 400);
    }

    pot.total = addCents(pot.total, amount);
    await pot.save({ session });

    return { pot, balance: await getBalance(userId, currency, rates, session) };
  });

  res.status(200).json({ status: "success", data: result });
});

export const withdrawFromPot = catchAsync(async (req, res) => {
  // In the pot's currency.
  const amount = parseAmount(req.body.amount);
  const { _id: userId, currency } = req.user;
  const rates = await getRates();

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

    return { pot, balance: await getBalance(userId, currency, rates, session) };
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
