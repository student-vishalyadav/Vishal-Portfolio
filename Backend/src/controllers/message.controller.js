import { z } from "zod";
import Message from "../models/Message.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { getDbStatus } from "../config/db.js";
import { sendContactNotificationEmail } from "../services/email.service.js";

// Zod Validation Schema for Contact Messages
export const contactSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, { message: "Name must be at least 2 characters" })
    .max(100, { message: "Name cannot exceed 100 characters" }),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email({ message: "Invalid email format" }),
  subject: z
    .string({ required_error: "Subject is required" })
    .trim()
    .min(3, { message: "Subject must be at least 3 characters" })
    .max(150, { message: "Subject cannot exceed 150 characters" }),
  message: z
    .string({ required_error: "Message is required" })
    .trim()
    .min(10, { message: "Message must be at least 10 characters" })
    .max(3000, { message: "Message cannot exceed 3000 characters" }),
});

/**
 * @desc    Submit a new contact message
 * @route   POST /api/contact
 * @access  Public
 */
export const submitContact = async (req, res, next) => {
  try {
    if (req.body?.hp_token) return successResponse(res, 201, "Your message has been received.", null);
    // 1. Zod Validation
    const validationResult = contactSchema.safeParse(req.body);
    if (!validationResult.success) {
      const issues = validationResult.error.issues || validationResult.error.errors || [];
      const errorMap = issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));
      return errorResponse(res, 400, "Validation Error", errorMap);
    }

    const { name, email, subject, message } = validationResult.data;
    if (!getDbStatus()) return errorResponse(res, 503, "Message storage is unavailable. Please email directly.");
    const savedMessage = await Message.create({ name, email, subject, message });

    if (!savedMessage) {
      return errorResponse(res, 500, "Failed to persist contact message to storage.");
    }

    // 3. Attempt to send email notification (non-blocking, never loses the saved record)
    sendContactNotificationEmail({
      name: savedMessage.name,
      email: savedMessage.email,
      subject: savedMessage.subject,
      message: savedMessage.message,
      messageId: savedMessage._id,
      createdAt: savedMessage.createdAt,
    })
      .then(async (emailResult) => {
        if (getDbStatus() && savedMessage._id) {
          try {
            await Message.findByIdAndUpdate(savedMessage._id, {
              notificationSent: Boolean(emailResult.success),
              notificationError: emailResult.error || emailResult.warning || null,
            });
          } catch (dbErr) {
            console.error("[Email Notification Status DB Update Error]:", dbErr.message);
          }
        }
      })
      .catch((err) => {
        console.error("[Email Notification Dispatch Failure]:", err.message);
      });

    return successResponse(
      res,
      201,
      "Your message has been received! Thank you for reaching out.",
      {
        id: savedMessage._id,
        name: savedMessage.name,
        subject: savedMessage.subject,
        createdAt: savedMessage.createdAt,
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all messages (for admin review)
 * @route   GET /api/contact
 * @access  Private / Protected
 */
export const getMessages = async (req, res, next) => {
  try {
    if (getDbStatus()) {
      const messages = await Message.find().sort({ createdAt: -1 });
      return successResponse(res, 200, "Messages retrieved successfully", messages);
    } else {
      return errorResponse(res, 503, "Message storage is unavailable.");
    }
  } catch (error) {
    next(error);
  }
};
