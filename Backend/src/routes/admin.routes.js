import express from "express";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";
import {
  getAdminStats,
  getAdminProjects,
  createAdminProject,
  updateAdminProject,
  deleteAdminProject,
  getAdminSkills,
  createAdminSkill,
  updateAdminSkill,
  deleteAdminSkill,
  getAdminMessages,
  exportAdminMessages,
  markMessageRead,
  setMessageStatus,
  deleteAdminMessage,
} from "../controllers/admin.controller.js";

const router = express.Router();

// Enforce authentication & admin authorization on every /api/admin route
router.use(protect, requireAdmin);

// Dashboard Analytics
router.get("/stats", getAdminStats);

// Projects Management
router.get("/projects", getAdminProjects);
router.post("/projects", createAdminProject);
router.put("/projects/:id", updateAdminProject);
router.delete("/projects/:id", deleteAdminProject);

// Skills Management
router.get("/skills", getAdminSkills);
router.post("/skills", createAdminSkill);
router.put("/skills/:id", updateAdminSkill);
router.delete("/skills/:id", deleteAdminSkill);

// Messages Management
router.get("/messages", getAdminMessages);
router.get("/messages/export", exportAdminMessages);
router.patch("/messages/:id/read", markMessageRead);
router.patch("/messages/:id/status", setMessageStatus);
router.delete("/messages/:id", deleteAdminMessage);

export default router;

