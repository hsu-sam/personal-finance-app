import {
  getRecurringBills,
  type RecurringBillSort,
} from "../services/recurringBillService.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";

const RECURRING_BILL_SORTS: readonly RecurringBillSort[] = [
  "latest",
  "oldest",
  "aToZ",
  "zToA",
  "highest",
  "lowest",
];

export const getAllRecurringBills = catchAsync(async (req, res) => {
  const { search = "", sort = "latest" } = req.query;

  if (typeof search !== "string") {
    throw new AppError("search must be text", 400);
  }
  if (!RECURRING_BILL_SORTS.includes(sort as RecurringBillSort)) {
    throw new AppError(
      `sort must be one of: ${RECURRING_BILL_SORTS.join(", ")}`,
      400,
    );
  }

  const { bills, summary } = await getRecurringBills(
    req.user._id,
    req.user.timezone,
    search,
    sort as RecurringBillSort,
  );

  res.status(200).json({
    status: "success",
    results: bills.length,
    data: { bills, summary },
  });
});
