import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { once } from "node:events";
import Media from "../models/Media.js";
import Message from "../models/Message.js";
import {
  CmsError, getOrCreateSite, getPublishedSite, getSiteForAdmin, publishDraft,
  restoreVersionToDraft, saveDraft,
} from "../services/cms.service.js";

const handleError = (res, next, error) => {
  if (error instanceof CmsError) return errorResponse(res, error.status, error.message, error.details);
  return next(error);
};

export const getPublicSite = async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");
    return successResponse(res, 200, "Published portfolio content", await getPublishedSite());
  } catch (error) { return handleError(res, next, error); }
};

export const getAdminSite = async (req, res, next) => {
  try { return successResponse(res, 200, "Portfolio editor content", await getSiteForAdmin()); }
  catch (error) { return handleError(res, next, error); }
};

export const getAdminPreview = async (req, res, next) => {
  try {
    const site = await getSiteForAdmin();
    res.set("Cache-Control", "no-store");
    return successResponse(res, 200, "Protected draft preview", { content: site.draft, draftRevision: site.draftRevision });
  } catch (error) { return handleError(res, next, error); }
};

export const putAdminDraft = async (req, res, next) => {
  try {
    const result = await saveDraft(req.body.content, req.body.expectedRevision, req.user.email);
    return successResponse(res, 200, "Draft saved", result);
  } catch (error) { return handleError(res, next, error); }
};

export const postAdminPublish = async (req, res, next) => {
  try {
    const result = await publishDraft(req.body.expectedRevision, req.user.email);
    return successResponse(res, 200, "Portfolio published", result);
  } catch (error) { return handleError(res, next, error); }
};

export const postAdminRestore = async (req, res, next) => {
  try {
    const revision = Number(req.params.revision);
    if (!Number.isInteger(revision)) return errorResponse(res, 400, "Invalid version number.");
    const result = await restoreVersionToDraft(revision, req.body.expectedRevision, req.user.email);
    return successResponse(res, 200, "Version restored to draft", result);
  } catch (error) { return handleError(res, next, error); }
};

export const exportSiteBackup = async (req, res, next) => {
  try {
    const site = await getOrCreateSite();
    const messages = await Message.find().sort({ createdAt: 1 }).lean();
    const date = new Date().toISOString().slice(0, 10);
    res.set("Content-Type", "application/json; charset=utf-8");
    res.set("Content-Disposition", `attachment; filename="portfolio-backup-${date}.json"`);
    res.set("Cache-Control", "private, no-store");
    res.write(`{"schemaVersion":1,"exportedAt":${JSON.stringify(new Date().toISOString())},"site":${JSON.stringify(site.toObject())},"messages":${JSON.stringify(messages)},"media":[`);
    let first = true;
    for await (const file of Media.find().select("+data").lean().cursor()) {
      const record = { ...file, dataBase64: file.data.toString("base64") };
      delete record.data;
      if (!res.write(`${first ? "" : ","}${JSON.stringify(record)}`)) await once(res, "drain");
      first = false;
    }
    return res.end("]}");
  } catch (error) {
    if (res.headersSent) return res.destroy(error);
    return handleError(res, next, error);
  }
};
