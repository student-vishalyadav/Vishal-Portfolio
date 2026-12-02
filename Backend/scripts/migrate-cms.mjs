import dotenv from "dotenv";
import mongoose from "mongoose";
import baseline from "../../shared/defaultContent.json" with { type: "json" };
import CmsSite from "../src/models/CmsSite.js";
import { validateSiteContent } from "../src/validation/cms.validation.js";

dotenv.config({ path: new URL("../.env", import.meta.url) });
const apply = process.argv.includes("--apply");
const clone = (value) => structuredClone(value);

function addMissing(current, defaults, path = "") {
  if (current === undefined) return clone(defaults);
  if (Array.isArray(defaults) && Array.isArray(current)) {
    if (!defaults.length || typeof defaults[0] !== "object") return current;
    const byId = new Map(defaults.map((item) => [item.id, item]));
    const merged = current.map((item) => addMissing(item, byId.get(item.id) || defaults[0], `${path}[]`));
    if (path === "sections") {
      const ids = new Set(merged.map((item) => item.id));
      for (const item of defaults) if (!ids.has(item.id)) merged.push(clone(item));
    }
    return merged;
  }
  if (defaults && typeof defaults === "object" && !Array.isArray(defaults) && current && typeof current === "object" && !Array.isArray(current)) {
    const result = { ...current };
    for (const [key, value] of Object.entries(defaults)) result[key] = addMissing(result[key], value, path ? `${path}.${key}` : key);
    return result;
  }
  if (path.endsWith(".icon") && ["Layout", "Server", "Layers", "Cpu"].includes(current)) return "";
  return current;
}

if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required for migration.");
await mongoose.connect(process.env.MONGODB_URI);
try {
  const site = await CmsSite.findOne({ key: "portfolio" });
  if (!site) {
    console.log("No CMS document exists. The first admin read will create the current baseline.");
  } else {
    const draft = addMissing(site.draft, baseline);
    const published = addMissing(site.published, baseline);
    const draftCheck = validateSiteContent(draft);
    const publishedCheck = validateSiteContent(published);
    if (!draftCheck.success || !publishedCheck.success) {
      console.error("Migration validation failed:", JSON.stringify({ draft: draftCheck.error?.issues, published: publishedCheck.error?.issues }));
      process.exitCode = 1;
    } else {
      const changed = JSON.stringify(draft) !== JSON.stringify(site.draft) || JSON.stringify(published) !== JSON.stringify(site.published);
      console.log(changed ? "Additive CMS migration is needed." : "CMS document already matches the current schema.");
      if (changed && apply) {
        const versions = site.versions.map((version) => ({
          revision: version.revision,
          snapshot: addMissing(version.snapshot, baseline),
          publishedAt: version.publishedAt,
          actor: version.actor,
        }));
        const updated = await CmsSite.updateOne(
          { _id: site._id, draftRevision: site.draftRevision, publishedRevision: site.publishedRevision, updatedAt: site.updatedAt },
          { $set: { draft, published, versions }, $push: { activity: { action: "Additive schema migration", actor: "system", at: new Date() } } }
        );
        if (updated.modifiedCount !== 1) throw new Error("CMS document changed during migration. Retry after reviewing it.");
        console.log("Additive CMS migration applied. Existing values and revisions were retained.");
      } else if (changed) console.log("Dry run only. Run with --apply to add missing fields.");
    }
  }
} finally { await mongoose.disconnect(); }
