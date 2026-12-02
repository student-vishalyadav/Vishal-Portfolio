import express from "express";
import rateLimit from "express-rate-limit";
import { submitContact, getMessages } from "../controllers/message.controller.js";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Rate limiter for contact submissions: 5 requests per 15 minutes
const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact requests from this IP. Please wait 15 minutes before retrying.",
  },
});

router.post("/", contactRateLimiter, submitContact);
router.get("/", protect, requireAdmin, getMessages);

export default router;

