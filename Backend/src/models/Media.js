import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 180 },
  mimeType: { type: String, required: true, enum: ["image/jpeg", "image/png", "image/webp", "application/pdf"] },
  size: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
  alt: { type: String, default: "", maxlength: 200 },
  data: { type: Buffer, required: true, select: false },
  uploadedBy: { type: String, required: true },
}, { timestamps: true });

mediaSchema.index({ createdAt: -1 });
export default mongoose.model("Media", mediaSchema);
