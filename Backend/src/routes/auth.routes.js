import express from "express";
import rateLimit from "express-rate-limit";
import { loginUser, getMe, logoutUser, changePassword } from "../controllers/auth.controller.js";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Rate limiter for admin login: max 5 attempts per 15 minutes per IP
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please wait 15 minutes before retrying.",
  },
});

router.post("/login", loginRateLimiter, loginUser);
router.get("/me", protect, getMe);
router.post("/logout", logoutUser);
router.post("/change-password", protect, requireAdmin, changePassword);

export default router;
