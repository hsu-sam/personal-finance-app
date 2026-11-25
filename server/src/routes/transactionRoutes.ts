import express from "express";
import {
  getAllTransactions,
  getSummary,
} from "../controllers/transactionController.js";

const router = express.Router();

router.get("/", getAllTransactions);
router.get("/summary", getSummary);

export default router;
