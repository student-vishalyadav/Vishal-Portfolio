import { z } from "zod";
import Project from "../models/Project.js";
import Skill from "../models/Skill.js";
import Message from "../models/Message.js";
import CmsSite from "../models/CmsSite.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { getDbStatus } from "../config/db.js";

// Validation Schemas
const projectSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters"),
  slug: z.string().trim().min(2).optional(),
  subtitle: z.string().trim().optional(),
  category: z.enum(["Full Stack", "Frontend", "Backend"]).default("Full Stack"),
  description: z.string().trim().min(5, "Description must be at least 5 characters"),
  summary: z.string().trim().optional(),
  problem: z.string().trim().optional(),
  solution: z.string().trim().optional(),
  role: z.string().trim().optional(),
  technicalDetails: z.string().trim().optional(),
  techStack: z.array(z.string()).min(1, "At least one technology is required"),
  githubUrl: z.string().trim().optional().default(""),
  liveDemoUrl: z.string().trim().optional().default(""),
  featured: z.boolean().default(true),
  order: z.number().default(0),
});

const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required"),
  category: z.enum(["frontend", "backend", "databases", "tools"]),
  level: z.string().trim().default("Core"),
  tag: z.string().trim().default("Technology"),
  order: z.number().default(0),
});

/**
 * @desc    Get dashboard verifiable analytics
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
export const getAdminStats = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Dashboard data is unavailable.");
    const [site, totalMessages, unreadMessages] = await Promise.all([
      CmsSite.findOne({ key: "portfolio" }).select("draft published").lean(),
      Message.countDocuments(), Message.countDocuments({ read: false }),
    ]);
    const draft = site?.draft;
    const published = site?.published;

    return successResponse(res, 200, "Dashboard statistics retrieved", {
      totalProjects: draft?.projects?.length || 0,
      publishedProjects: published?.projects?.filter((item) => item.status === "published" && item.visibility === "public").length || 0,
      draftProjects: draft?.projects?.filter((item) => item.status === "draft").length || 0,
      totalMessages,
      unreadMessages,
      totalSkills: draft?.skills?.length || 0,
      experienceEntries: draft?.experience?.length || 0,
      dbStatus: "connected",
    });
  } catch (error) {
    next(error);
  }
};

/* ---------------- PROJECTS CRUD ---------------- */

export const getAdminProjects = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const projects = await Project.find().sort({ order: 1, createdAt: -1 });
    return successResponse(res, 200, "Projects retrieved", projects);
  } catch (error) {
    next(error);
  }
};

export const createAdminProject = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, 400, "Validation Error", parsed.error.issues.map((i) => i.message));
    }

    const projectData = parsed.data;
    if (!projectData.slug) {
      projectData.slug = projectData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
    }

    const existing = await Project.findOne({ slug: projectData.slug });
    if (existing) projectData.slug = `${projectData.slug}-${Date.now().toString().slice(-4)}`;
    const created = await Project.create(projectData);
    return successResponse(res, 201, "Project created successfully", created);
  } catch (error) {
    next(error);
  }
};

export const updateAdminProject = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const { id } = req.params;
    const parsed = projectSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, 400, "Validation Error", parsed.error.issues.map((i) => i.message));
    }

    const updated = await Project.findByIdAndUpdate(id, parsed.data, {
      returnDocument: "after", runValidators: true,
    });
    if (!updated) return errorResponse(res, 404, "Project not found");
    return successResponse(res, 200, "Project updated successfully", updated);
  } catch (error) {
    next(error);
  }
};

export const deleteAdminProject = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const { id } = req.params;
    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) return errorResponse(res, 404, "Project not found");
    return successResponse(res, 200, "Project deleted successfully", { id });
  } catch (error) {
    next(error);
  }
};

/* ---------------- SKILLS CRUD ---------------- */

export const getAdminSkills = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const skills = await Skill.find().sort({ category: 1, order: 1 });
    return successResponse(res, 200, "Skills retrieved", skills);
  } catch (error) {
    next(error);
  }
};

export const createAdminSkill = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, 400, "Validation Error", parsed.error.issues.map((i) => i.message));
    }

    const created = await Skill.create(parsed.data);
    return successResponse(res, 201, "Skill created successfully", created);
  } catch (error) {
    next(error);
  }
};

export const updateAdminSkill = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const { id } = req.params;
    const parsed = skillSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, 400, "Validation Error", parsed.error.issues.map((i) => i.message));
    }

    const updated = await Skill.findByIdAndUpdate(id, parsed.data, {
      returnDocument: "after", runValidators: true,
    });
    if (!updated) return errorResponse(res, 404, "Skill not found");
    return successResponse(res, 200, "Skill updated successfully", updated);
  } catch (error) {
    next(error);
  }
};

export const deleteAdminSkill = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Legacy portfolio data is unavailable.");
    const { id } = req.params;
    const deleted = await Skill.findByIdAndDelete(id);
    if (!deleted) return errorResponse(res, 404, "Skill not found");
    return successResponse(res, 200, "Skill deleted successfully", { id });
  } catch (error) {
    next(error);
  }
};

/* ---------------- MESSAGES MANAGEMENT ---------------- */

export const getAdminMessages = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Message storage is unavailable.");
    const { search = "", filter = "all" } = req.query;
    if (typeof search !== "string" || search.length > 100 || !["all", "unread", "read", "archived", "spam"].includes(filter)) return errorResponse(res, 400, "Invalid inquiry filter.");
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const limit = Math.max(1, Math.min(100, Number.parseInt(req.query.limit, 10) || 25));
    const query = {};
    if (filter === "unread") query.read = false;
    if (filter === "read") query.read = true;
    if (filter === "archived" || filter === "spam") query.status = filter;
    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = ["name", "email", "subject", "message"].map((field) => ({ [field]: { $regex: escaped, $options: "i" } }));
    }
    const [total, items] = await Promise.all([
      Message.countDocuments(query),
      Message.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ]);
    return successResponse(res, 200, "Messages retrieved", { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (error) {
    next(error);
  }
};

export const exportAdminMessages = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Message storage is unavailable.");
    const filter = req.query.filter;
    const search = req.query.search || "";
    if ((filter && !["all", "unread", "read", "archived", "spam"].includes(filter)) || typeof search !== "string" || search.length > 100) return errorResponse(res, 400, "Invalid inquiry filter.");
    const query = {};
    if (filter === "unread") query.read = false;
    if (filter === "read") query.read = true;
    if (filter === "archived" || filter === "spam") query.status = filter;
    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = ["name", "email", "subject", "message"].map((field) => ({ [field]: { $regex: escaped, $options: "i" } }));
    }
    const records = await Message.find(query).sort({ createdAt: -1 }).limit(5000).lean();
    const csvCell = (value) => {
      const raw = String(value ?? "");
      const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const rows = [["Name", "Email", "Subject", "Message", "Received", "Status"], ...records.map((item) => [item.name, item.email, item.subject, item.message, item.createdAt?.toISOString(), item.status || (item.read ? "read" : "unread")])];
    res.set("Content-Type", "text/csv; charset=utf-8");
    res.set("Content-Disposition", "attachment; filename=portfolio-inquiries.csv");
    res.set("Cache-Control", "private, no-store");
    return res.send(`\ufeff${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`);
  } catch (error) { return next(error); }
};

export const markMessageRead = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Message storage is unavailable.");
    const { id } = req.params;
    const { read = true } = req.body;
    if (typeof read !== "boolean") return errorResponse(res, 400, "Read must be a boolean.");

    const updated = await Message.findByIdAndUpdate(id, { read }, { returnDocument: "after" });
    if (!updated) return errorResponse(res, 404, "Message not found");
    return successResponse(res, 200, "Message status updated", updated);
  } catch (error) {
    next(error);
  }
};

export const setMessageStatus = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Message storage is unavailable.");
    const { status } = req.body;
    if (!["active", "archived", "spam"].includes(status)) return errorResponse(res, 400, "Invalid message status.");
    const updated = await Message.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after", runValidators: true });
    if (!updated) return errorResponse(res, 404, "Message not found.");
    return successResponse(res, 200, "Message status updated", updated);
  } catch (error) { return next(error); }
};

export const deleteAdminMessage = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Message storage is unavailable.");
    const { id } = req.params;
    const deleted = await Message.findByIdAndDelete(id);
    if (!deleted) return errorResponse(res, 404, "Message not found");
    return successResponse(res, 200, "Message deleted successfully", { id });
  } catch (error) {
    next(error);
  }
};

