import express from "express";
import {
  createRecurring,
  deleteRecurringItem,
  getAllRecurring,
  getRecurringHistory,
  payRecurringItem,
  updateRecurring,
} from "../controllers/recurringController.js";

const router = express.Router();

router.route("/").get(getAllRecurring).post(createRecurring);
router.route("/:id").patch(updateRecurring).delete(deleteRecurringItem);
router.get("/:id/history", getRecurringHistory);
router.post("/:id/pay", payRecurringItem);

export default router;
