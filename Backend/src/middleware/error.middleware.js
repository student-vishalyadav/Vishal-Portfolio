import { errorResponse } from "../utils/apiResponse.js";

// Not Found (404) Handler
export const notFoundHandler = (req, res, next) => {
  return errorResponse(res, 404, "Route not found.");
};

// Global Error Handler
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const isProduction = process.env.NODE_ENV === "production";
  console.error(`[Error] ${req.method} ${req.path}: ${err.name || "Error"}${isProduction ? "" : `: ${err.message}`}`);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "An unexpected error occurred.";
  let errors = null;

  // Handle Mongoose Validation Error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Database Validation Failed";
    errors = Object.values(err.errors).map((val) => val.message);
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  }

  // Handle Mongo duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value entered for ${field}.`;
  }

  if (isProduction && statusCode >= 500) {
    message = "An unexpected server error occurred.";
    errors = null;
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    stack: isProduction ? undefined : err.stack,
    timestamp: new Date().toISOString(),
  });
};

