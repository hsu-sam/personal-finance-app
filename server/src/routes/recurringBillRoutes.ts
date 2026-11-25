import express from "express";
import { getAllRecurringBills } from "../controllers/recurringBillController.js";

const router = express.Router();

router.get("/", getAllRecurringBills);

export default router;
