import Budget from "../models/budgetModels.js";
import {
  addSpending,
  getBudgetsWithSummary,
} from "../services/budgetService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";

export const getAllBudgets = catchAsync(async (req, res) => {
  const { budgets, summary } = await getBudgetsWithSummary(req.user._id);

  res.status(200).json({
    status: "success",
    results: budgets.length,
    data: { budgets, summary },
  });
});

export const createBudget = catchAsync(async (req, res) => {
  const { category, maximum, theme } = req.body;
  const budget = await Budget.create({
    user: req.user._id,
    category,
    maximum,
    theme,
  });

  // A new card shows its spending straight away, as the README requires.
  const [withSpending] = await addSpending(req.user._id, [budget]);

  res.status(201).json({ status: "success", data: { budget: withSpending } });
});

export const updateBudget = catchAsync(async (req, res) => {
  const { category, maximum, theme } = req.body;
  const budget = await Budget.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { category, maximum, theme },
    { returnDocument: "after", runValidators: true },
  );

  if (!budget) throw new AppError("No budget found with that ID", 404);

  const [withSpending] = await addSpending(req.user._id, [budget]);

  res.status(200).json({ status: "success", data: { budget: withSpending } });
});

export const deleteBudget = catchAsync(async (req, res) => {
  const budget = await Budget.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!budget) throw new AppError("No budget found with that ID", 404);

  res.status(204).json({ status: "success", data: null });
});
