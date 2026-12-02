import baseline from "../../../shared/defaultContent.json" with { type: "json" };
import CmsSite from "../models/CmsSite.js";
import Media from "../models/Media.js";
import { getDbStatus } from "../config/db.js";
import { validateSiteContent } from "../validation/cms.validation.js";

const clone = (value) => structuredClone(value);
const siteKey = "portfolio";
const initialSnapshot = validateSiteContent(baseline);
if (!initialSnapshot.success) {
  throw new Error(`Invalid portfolio baseline: ${initialSnapshot.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")}`);
}

export class CmsError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const getBaselineContent = () => clone(initialSnapshot.data);

export const requireCmsDatabase = () => {
  if (!getDbStatus()) throw new CmsError(503, "The content database is unavailable. Changes were not saved.");
};

export const getOrCreateSite = async () => {
  requireCmsDatabase();
  const now = new Date();
  return CmsSite.findOneAndUpdate(
    { key: siteKey },
    { $setOnInsert: {
      key: siteKey, draft: getBaselineContent(), published: getBaselineContent(),
      draftRevision: 1, publishedRevision: 1, publishedAt: now,
      versions: [{ revision: 1, snapshot: getBaselineContent(), publishedAt: now, actor: "baseline" }],
      activity: [{ action: "Baseline created", actor: "system", at: now }],
    } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
};

export const getSiteForAdmin = async () => {
  const site = await getOrCreateSite();
  return {
    draft: clone(site.draft), published: clone(site.published),
    draftRevision: site.draftRevision, publishedRevision: site.publishedRevision,
    updatedAt: site.updatedAt, publishedAt: site.publishedAt,
    versions: site.versions.map(({ revision, publishedAt, actor }) => ({ revision, publishedAt, actor })),
    activity: site.activity.slice(-20).reverse(),
  };
};

export const getPublishedSite = async () => {
  if (!getDbStatus()) {
    if (process.env.NODE_ENV === "production") throw new CmsError(503, "Portfolio content is temporarily unavailable.");
    return { content: toPublicContent(getBaselineContent()), revision: 1, source: "development-baseline" };
  }
  const site = await getOrCreateSite();
  return { content: toPublicContent(site.published), revision: site.publishedRevision, source: "database" };
};

export const toPublicContent = (snapshot) => {
  const content = clone(snapshot);
  const visible = (items) => items.filter((item) => item.visible !== false).sort((a, b) => a.order - b.order);
  content.sections = content.sections.filter((item) => item.enabled).sort((a, b) => a.order - b.order);
  content.navigation = content.navigation.filter((item) => item.enabled).sort((a, b) => a.order - b.order);
  content.projects = content.projects.filter((item) => item.status === "published" && item.visibility === "public").sort((a, b) => a.order - b.order);
  content.additionalProjects = visible(content.additionalProjects);
  content.services = visible(content.services);
  content.experience = visible(content.experience);
  content.skillCategories = visible(content.skillCategories);
  const categoryIds = new Set(content.skillCategories.map((item) => item.id));
  content.skills = visible(content.skills).filter((item) => categoryIds.has(item.category));
  content.education = visible(content.education);
  content.certifications = visible(content.certifications);
  content.testimonials = visible(content.testimonials).filter((item) => item.approved);
  content.footer.links = content.footer.links.filter((item) => item.enabled).sort((a, b) => a.order - b.order);
  if (!content.seo.canonicalUrl && process.env.PUBLIC_SITE_URL) content.seo.canonicalUrl = process.env.PUBLIC_SITE_URL.replace(/\/$/, "");
  return content;
};

const formatIssues = (issues) => issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
const activityEntry = (action, actor) => ({ action, actor, at: new Date() });

const checkMediaReferences = async (snapshot) => {
  const references = [];
  const visit = (value, path = "") => {
    if (typeof value === "string" && value.startsWith("/api/media/")) {
      const match = /^\/api\/media\/([a-f\d]{24})$/i.exec(value);
      if (!match) throw new CmsError(400, `Invalid media reference at ${path}.`);
      references.push({ id: match[1], path });
    } else if (Array.isArray(value)) value.forEach((item, index) => visit(item, `${path}.${index}`));
    else if (value && typeof value === "object") Object.entries(value).forEach(([key, item]) => visit(item, path ? `${path}.${key}` : key));
  };
  visit(snapshot);
  if (!references.length) return;
  const files = await Media.find({ _id: { $in: [...new Set(references.map((item) => item.id))] } }).select("mimeType").lean();
  const found = new Map(files.map((item) => [String(item._id), item.mimeType]));
  for (const reference of references) {
    const type = found.get(reference.id);
    if (!type) throw new CmsError(400, `The file used at ${reference.path} no longer exists. Choose another image.`);
    const imageField = /(?:^|\.)(?:portraitUrl|backgroundImageUrl|profileImageUrl|thumbnailUrl|logoUrl|faviconUrl|iconUrl|imageUrl|ogImageUrl|icon)$/.test(reference.path)
      || /\.screenshots\.\d+\.url$/.test(reference.path);
    if (imageField && !type.startsWith("image/")) throw new CmsError(400, `The file at ${reference.path} must be an image.`);
  }
};

export const saveDraft = async (value, expectedRevision, actor) => {
  requireCmsDatabase();
  const parsed = validateSiteContent(value);
  if (!parsed.success) throw new CmsError(400, "Content validation failed.", formatIssues(parsed.error.issues));
  await checkMediaReferences(parsed.data);
  if (!Number.isInteger(expectedRevision)) throw new CmsError(400, "A draft revision is required.");
  await getOrCreateSite();
  const site = await CmsSite.findOneAndUpdate(
    { key: siteKey, draftRevision: expectedRevision },
    { $set: { draft: parsed.data }, $inc: { draftRevision: 1 },
      $push: { activity: { $each: [activityEntry("Draft saved", actor)], $slice: -50 } } },
    { returnDocument: "after" }
  );
  if (!site) throw new CmsError(409, "This draft changed in another session. Reload before saving.");
  return { draftRevision: site.draftRevision, updatedAt: site.updatedAt };
};

export const publishDraft = async (expectedRevision, actor) => {
  requireCmsDatabase();
  const site = await getOrCreateSite();
  if (site.draftRevision !== expectedRevision) throw new CmsError(409, "This draft changed in another session. Reload before publishing.");
  const parsed = validateSiteContent(site.draft);
  if (!parsed.success) throw new CmsError(400, "Draft validation failed.", formatIssues(parsed.error.issues));
  await checkMediaReferences(parsed.data);
  const nextRevision = site.publishedRevision + 1;
  const now = new Date();
  const updated = await CmsSite.findOneAndUpdate(
    { key: siteKey, draftRevision: expectedRevision, publishedRevision: site.publishedRevision },
    { $set: { published: parsed.data, publishedRevision: nextRevision, publishedAt: now },
      $push: {
        versions: { $each: [{ revision: nextRevision, snapshot: parsed.data, publishedAt: now, actor }], $slice: -20 },
        activity: { $each: [activityEntry("Site published", actor)], $slice: -50 },
      } },
    { returnDocument: "after" }
  );
  if (!updated) throw new CmsError(409, "The site changed in another session. Reload before publishing.");
  return { publishedRevision: updated.publishedRevision, publishedAt: updated.publishedAt };
};

export const restoreVersionToDraft = async (revision, expectedRevision, actor) => {
  requireCmsDatabase();
  const site = await getOrCreateSite();
  const version = site.versions.find((item) => item.revision === revision);
  if (!version) throw new CmsError(404, "Version not found.");
  const updated = await CmsSite.findOneAndUpdate(
    { key: siteKey, draftRevision: expectedRevision },
    { $set: { draft: clone(version.snapshot) }, $inc: { draftRevision: 1 },
      $push: { activity: { $each: [activityEntry(`Version ${revision} restored to draft`, actor)], $slice: -50 } } },
    { returnDocument: "after" }
  );
  if (!updated) throw new CmsError(409, "This draft changed in another session. Reload before restoring.");
  return { draft: clone(updated.draft), draftRevision: updated.draftRevision };
};
