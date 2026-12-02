import { Router } from "express";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";
import {
  getPublicSite, getAdminSite, getAdminPreview,
  putAdminDraft, postAdminPublish, postAdminRestore, exportSiteBackup,
} from "../controllers/cms.controller.js";

const router = Router();
router.get("/", getPublicSite);
router.get("/admin", protect, requireAdmin, getAdminSite);
router.get("/preview", protect, requireAdmin, getAdminPreview);
router.get("/export", protect, requireAdmin, exportSiteBackup);
router.put("/draft", protect, requireAdmin, putAdminDraft);
router.post("/publish", protect, requireAdmin, postAdminPublish);
router.post("/restore/:revision", protect, requireAdmin, postAdminRestore);

export default router;
