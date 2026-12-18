import express from "express";
import {
  forgotPassword,
  login,
  logout,
  protect,
  resendVerification,
  resetPassword,
  signup,
  updatePassword,
  verifyEmail,
} from "../controllers/authController.js";
import {
  getMe,
  updateCurrency,
  updateNotifications,
} from "../controllers/userController.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.patch("/verify-email/:token", verifyEmail);
router.post("/resend-verification", resendVerification);
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password/:token", resetPassword);

router.use(protect);

router.patch("/update-password", updatePassword);
router.get("/me", getMe);
router.patch("/me/notifications", updateNotifications);
router.patch("/me/currency", updateCurrency);

export default router;
