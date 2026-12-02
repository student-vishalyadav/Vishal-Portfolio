import { Router, json } from "express";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";
import { listMedia, uploadMedia, getPublicMedia, getAdminMedia, deleteMedia } from "../controllers/media.controller.js";

const router = Router();
router.get("/admin", protect, requireAdmin, listMedia);
router.post("/admin", protect, requireAdmin, json({ limit: "8mb" }), uploadMedia);
router.get("/admin/:id/file", protect, requireAdmin, getAdminMedia);
router.delete("/admin/:id", protect, requireAdmin, deleteMedia);
router.get("/:id", getPublicMedia);
export default router;
