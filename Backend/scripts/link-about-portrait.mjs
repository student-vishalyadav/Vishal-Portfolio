import dotenv from "dotenv";
import mongoose from "mongoose";
import CmsSite from "../src/models/CmsSite.js";
import { validateSiteContent } from "../src/validation/cms.validation.js";

dotenv.config({ path: new URL("../.env", import.meta.url) });
if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
const apply = process.argv.includes("--apply");
const legacyUrl = "/portrait.jpg";

await mongoose.connect(process.env.MONGODB_URI);
try {
  const site = await CmsSite.findOne({ key: "portfolio" });
  if (!site) throw new Error("Portfolio CMS document was not found.");
  const draftUrl = site.draft.about.profileImageUrl;
  const publishedUrl = site.published.about.profileImageUrl;
  if (draftUrl !== legacyUrl || publishedUrl !== legacyUrl) {
    console.log("No legacy About portrait to link; existing image settings were preserved.");
  } else if (JSON.stringify(site.draft) !== JSON.stringify(site.published)) {
    throw new Error("The draft differs from the published site. Resolve or publish the draft before linking the About portrait.");
  } else {
    const next = structuredClone(site.published);
    next.about.profileImageUrl = "";
    next.about.showProfileImage = true;
    const parsed = validateSiteContent(next);
    if (!parsed.success) throw new Error(`Updated content failed validation: ${JSON.stringify(parsed.error.issues)}`);
    console.log(`About currently uses ${legacyUrl}; Hero uses ${site.published.hero.portraitUrl}.`);
    if (!apply) console.log("Dry run only. Use --apply to make About follow the Hero portrait.");
    else {
      const now = new Date();
      const nextRevision = site.publishedRevision + 1;
      const updated = await CmsSite.findOneAndUpdate(
        {
          _id: site._id, draftRevision: site.draftRevision,
          publishedRevision: site.publishedRevision, updatedAt: site.updatedAt,
          "draft.about.profileImageUrl": legacyUrl,
          "published.about.profileImageUrl": legacyUrl,
        },
        {
          $set: { draft: parsed.data, published: parsed.data, publishedAt: now },
          $inc: { draftRevision: 1, publishedRevision: 1 },
          $push: {
            versions: { $each: [{ revision: nextRevision, snapshot: parsed.data, publishedAt: now, actor: "system:about-portrait-link" }], $slice: -20 },
            activity: { $each: [{ action: "About portrait linked to Hero portrait", actor: "system", at: now }], $slice: -50 },
          },
        },
        { returnDocument: "after" }
      );
      if (!updated) throw new Error("Portfolio content changed during the update. No image change was applied; review the current draft and retry.");
      console.log(`About now follows the Hero portrait. Published revision ${updated.publishedRevision}.`);
    }
  }
} finally { await mongoose.disconnect(); }
