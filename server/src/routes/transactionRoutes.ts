import express from "express";
import {
  createTransaction,
  deleteTransaction,
  getAllTransactions,
  getSummary,
  updateTransaction,
} from "../controllers/transactionController.js";

const router = express.Router();

router.route("/").get(getAllTransactions).post(createTransaction);
router.get("/summary", getSummary);
router.route("/:id").patch(updateTransaction).delete(deleteTransaction);

export default router;
