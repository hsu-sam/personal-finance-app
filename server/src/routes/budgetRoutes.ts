import express from "express";
import {
  createBudget,
  deleteBudget,
  getAllBudgets,
  updateBudget,
} from "../controllers/budgetController.js";

const router = express.Router();

router.route("/").get(getAllBudgets).post(createBudget);
router.route("/:id").patch(updateBudget).delete(deleteBudget);

export default router;
