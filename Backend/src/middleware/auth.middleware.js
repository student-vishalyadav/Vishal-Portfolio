import jwt from "jsonwebtoken";
import { errorResponse } from "../utils/apiResponse.js";
import User from "../models/User.js";
import { getDbStatus } from "../config/db.js";

/**
 * Extract token from Authorization header or Cookie
 */
function extractToken(req) {
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    return req.headers.authorization.split(" ")[1];
  }

  // Parse cookie header if present
  if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(";").reduce((acc, cookie) => {
      const [key, val] = cookie.trim().split("=");
      if (key && val) acc[key] = decodeURIComponent(val);
      return acc;
    }, {});
    if (cookies.admin_token) {
      return cookies.admin_token;
    }
  }

  return null;
}

export const protect = async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return errorResponse(res, 401, "Not authorized. Authentication token missing.");
  }

  try {
    if (!getDbStatus()) return errorResponse(res, 503, "The account database is unavailable.");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user || user.tokenVersion !== decoded.tokenVersion) return errorResponse(res, 401, "Account not found or session revoked.");
    req.user = user;

    next();
  } catch (error) {
    return errorResponse(res, 401, "Token verification failed or token has expired.");
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return errorResponse(res, 403, "Access forbidden. Administrator privileges required.");
  }
  next();
};
