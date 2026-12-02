import mongoose from "mongoose";
import Media from "../models/Media.js";
import CmsSite from "../models/CmsSite.js";
import { getDbStatus } from "../config/db.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

const maxBytes = 5 * 1024 * 1024;
const isPdf = (buffer) => buffer.subarray(0, 5).toString("ascii") === "%PDF-";
const isPng = (buffer) => buffer.length >= 45 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  && buffer.readUInt32BE(8) === 13 && buffer.subarray(12, 16).toString("ascii") === "IHDR"
  && buffer.readUInt32BE(16) > 0 && buffer.readUInt32BE(20) > 0
  && buffer.subarray(-8, -4).toString("ascii") === "IEND";
const isJpeg = (buffer) => buffer.length > 100 && buffer[0] === 0xff && buffer[1] === 0xd8
  && buffer[buffer.length - 2] === 0xff && buffer[buffer.length - 1] === 0xd9;
const isWebp = (buffer) => buffer.length >= 30 && buffer.subarray(0, 4).toString("ascii") === "RIFF"
  && buffer.readUInt32LE(4) + 8 <= buffer.length && buffer.subarray(8, 12).toString("ascii") === "WEBP"
  && ["VP8 ", "VP8L", "VP8X"].includes(buffer.subarray(12, 16).toString("ascii"));
const signatures = { "application/pdf": isPdf, "image/png": isPng, "image/jpeg": isJpeg, "image/webp": isWebp };
const mediaUrl = (id) => `/api/media/${id}`;
const validId = (value) => mongoose.isValidObjectId(value);

export const validateUpload = ({ name, mimeType, base64, alt }) => {
  if (typeof name !== "string" || !name.trim() || name.length > 180) throw new Error("A filename of at most 180 characters is required.");
  if (typeof alt !== "string" || alt.length > 200) throw new Error("Alternative text must be at most 200 characters.");
  if (!signatures[mimeType]) throw new Error("Upload a JPEG, PNG, WebP, or PDF file.");
  if (typeof base64 !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length > Math.ceil(maxBytes / 3) * 4 + 4) throw new Error("Invalid or oversized file data.");
  const data = Buffer.from(base64, "base64");
  if (data.length < 12 || data.length > maxBytes || !signatures[mimeType](data)) throw new Error("File type or size is invalid.");
  return { name: name.trim().replace(/[\\/]/g, "_"), mimeType, alt: alt.trim(), data, size: data.length };
};

export const listMedia = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Media storage is unavailable.");
    const media = await Media.find().select("name mimeType size alt createdAt").sort({ createdAt: -1 }).limit(200).lean();
    return successResponse(res, 200, "Media library", media.map((item) => ({ ...item, url: mediaUrl(item._id), previewUrl: `/api/media/admin/${item._id}/file` })));
  } catch (error) { return next(error); }
};

export const uploadMedia = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Media storage is unavailable. File was not saved.");
    let values;
    try { values = validateUpload(req.body); }
    catch (error) { return errorResponse(res, 400, error.message); }
    const media = await Media.create({ ...values, uploadedBy: req.user.email });
    return successResponse(res, 201, "Media uploaded", { id: media._id, name: media.name, mimeType: media.mimeType, size: media.size, alt: media.alt, url: mediaUrl(media._id), previewUrl: `/api/media/admin/${media._id}/file` });
  } catch (error) { return next(error); }
};

const serve = async (req, res, next, admin) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Media storage is unavailable.");
    if (!validId(req.params.id)) return errorResponse(res, 404, "Media not found.");
    if (!admin) {
      const site = await CmsSite.findOne({ key: "portfolio" }).select("published").lean();
      if (!site || !JSON.stringify(site.published).includes(mediaUrl(req.params.id))) return errorResponse(res, 404, "Media not found.");
    }
    const media = await Media.findById(req.params.id).select("+data");
    if (!media) return errorResponse(res, 404, "Media not found.");
    res.set("Content-Type", media.mimeType);
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Content-Disposition", `inline; filename="${media.name.replace(/["\r\n]/g, "_")}"`);
    res.set("Cache-Control", admin ? "private, no-store" : "public, max-age=300");
    return res.send(media.data);
  } catch (error) { return next(error); }
};

export const getPublicMedia = (req, res, next) => serve(req, res, next, false);
export const getAdminMedia = (req, res, next) => serve(req, res, next, true);

export const deleteMedia = async (req, res, next) => {
  try {
    if (!getDbStatus()) return errorResponse(res, 503, "Media storage is unavailable.");
    if (!validId(req.params.id)) return errorResponse(res, 404, "Media not found.");
    const site = await CmsSite.findOne({ key: "portfolio" }).select("draft published versions").lean();
    if (site && JSON.stringify(site).includes(mediaUrl(req.params.id))) return errorResponse(res, 409, "This file is used by a draft, published page, or saved version. Replace its references first.");
    const deleted = await Media.findByIdAndDelete(req.params.id);
    if (!deleted) return errorResponse(res, 404, "Media not found.");
    return successResponse(res, 200, "Media deleted", { id: req.params.id });
  } catch (error) { return next(error); }
};
