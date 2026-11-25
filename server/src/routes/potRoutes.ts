import express from "express";
import {
  createPot,
  deletePot,
  depositToPot,
  getAllPots,
  getPot,
  updatePot,
  withdrawFromPot,
} from "../controllers/potController.js";

const router = express.Router();

router.route("/").get(getAllPots).post(createPot);
router.route("/:id").get(getPot).patch(updatePot).delete(deletePot);
router.post("/:id/deposit", depositToPot);
router.post("/:id/withdraw", withdrawFromPot);

export default router;
