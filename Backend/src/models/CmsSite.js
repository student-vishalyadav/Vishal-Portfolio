import mongoose from "mongoose";

const revisionSchema = new mongoose.Schema({
  revision: { type: Number, required: true },
  snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  publishedAt: { type: Date, required: true },
  actor: { type: String, required: true },
}, { _id: false });

const activitySchema = new mongoose.Schema({
  action: { type: String, required: true },
  actor: { type: String, required: true },
  at: { type: Date, required: true },
}, { _id: false });

const cmsSiteSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: "portfolio" },
  draft: { type: mongoose.Schema.Types.Mixed, required: true },
  published: { type: mongoose.Schema.Types.Mixed, required: true },
  draftRevision: { type: Number, default: 1 },
  publishedRevision: { type: Number, default: 1 },
  publishedAt: { type: Date, default: Date.now },
  versions: { type: [revisionSchema], default: [] },
  activity: { type: [activitySchema], default: [] },
}, { timestamps: true, minimize: false });

export default mongoose.model("CmsSite", cmsSiteSchema);
