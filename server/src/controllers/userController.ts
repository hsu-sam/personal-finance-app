import { getBalance } from "../services/balanceService.js";
import catchAsync from "../utils/catchAsync.js";

export const getMe = catchAsync(async (req, res) => {
  const balance = await getBalance(req.user._id);

  res.status(200).json({
    status: "success",
    data: { user: { ...req.user.toJSON(), balance } },
  });
});
