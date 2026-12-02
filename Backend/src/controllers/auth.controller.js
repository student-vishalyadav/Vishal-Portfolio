import jwt from "jsonwebtoken";
import { timingSafeEqual } from "node:crypto";
import User from "../models/User.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { getDbStatus } from "../config/db.js";

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "12h" });
};

const bootstrapMatches = (candidate, configured) => {
  const a = Buffer.from(candidate || "");
  const b = Buffer.from(configured || "");
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
};

/**
 * @desc    Admin login endpoint with HttpOnly cookie & JWT
 * @route   POST /api/auth/login
 * @access  Public (Rate-limited)
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password || email.length > 254 || password.length > 128) {
      return errorResponse(res, 400, "Please provide email and password.");
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!getDbStatus()) return errorResponse(res, 503, "The account database is unavailable. Please retry shortly.");

    let user = await User.findOne({ email: trimmedEmail });
    const bootstrapEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const bootstrapPassword = process.env.ADMIN_PASSWORD;
    if (!user && bootstrapEmail === trimmedEmail && bootstrapPassword?.length >= 14) {
      const adminExists = await User.exists({ role: "admin" });
      if (!adminExists && bootstrapMatches(password, bootstrapPassword)) {
        user = await User.create({ name: "Vishal Yadav (Admin)", email: trimmedEmail, password, role: "admin" });
        console.log("[Auth] Initial administrator created from environment configuration.");
      }
    }

    if (!user || !(await user.matchPassword(password))) {
      return errorResponse(res, 401, "Invalid email or password.");
    }
    if (user.role !== "admin") return errorResponse(res, 403, "Administrator privileges required.");

    const authenticatedUser = { id: user._id, name: user.name, email: user.email, role: user.role };

    const token = generateToken({ id: String(user._id), role: user.role, tokenVersion: user.tokenVersion });

    // Set secure HttpOnly cookie
    const isProduction = process.env.NODE_ENV === "production";
    res.cookie("admin_token", token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      maxAge: 12 * 60 * 60 * 1000,
    });

    return successResponse(res, 200, "Authentication successful", {
      ...authenticatedUser,
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "The account database is unavailable.");
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== "string" || typeof newPassword !== "string" || newPassword.length < 14 || newPassword.length > 128) {
      return errorResponse(res, 400, "Provide the current password and a new password of 14 to 128 characters.");
    }
    const user = await User.findById(req.user._id);
    if (!user || !(await user.matchPassword(currentPassword))) return errorResponse(res, 401, "Current password is incorrect.");
    if (currentPassword === newPassword) return errorResponse(res, 400, "Choose a different password.");
    user.password = newPassword;
    user.tokenVersion += 1;
    await user.save();
    res.clearCookie("admin_token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" });
    return successResponse(res, 200, "Password changed. Sign in again.");
  } catch (error) { return next(error); }
};

/**
 * @desc    Get currently logged in admin user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  return successResponse(res, 200, "Session verified", {
    id: req.user._id || req.user.id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
  });
};

/**
 * @desc    Logout admin and clear cookie
 * @route   POST /api/auth/logout
 * @access  Public / Private
 */
export const logoutUser = (req, res) => {
  res.clearCookie("admin_token", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return successResponse(res, 200, "Logged out successfully");
};
