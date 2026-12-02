import express from "express";
import rateLimit from "express-rate-limit";
import { chatWithAssistant } from "../controllers/assistant.controller.js";

const router = express.Router();

// Rate limiter: max 15 requests per 10 minutes per IP
const assistantRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "You have reached the question limit for the AI assistant. Please wait a few minutes before trying again.",
  },
});

router.post("/chat", assistantRateLimiter, chatWithAssistant);

export default router;

