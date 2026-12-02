import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      index: true,
    },
    subtitle: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["Full Stack", "Frontend", "Backend"],
      default: "Full Stack",
    },
    order: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
    },
    problemStatement: {
      type: String,
      default: "",
    },
    problem: {
      type: String,
      default: "",
    },
    solution: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      default: "Full-Stack Developer",
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    goals: {
      type: [String],
      default: [],
    },
    targetAudience: {
      type: String,
      default: "",
    },
    features: {
      type: [String],
      default: [],
    },
    technicalDetails: {
      type: String,
      default: "",
    },
    architectureFlow: {
      type: String,
      default: "",
    },
    challenges: [
      {
        challenge: { type: String },
        solution: { type: String },
      },
    ],
    techStack: {
      type: [String],
      required: true,
    },
    githubUrl: {
      type: String,
      required: true,
    },
    repositoryUrl: {
      type: String,
    },
    liveDemoUrl: {
      type: String,
      required: true,
    },
    images: [
      {
        title: { type: String },
        caption: { type: String },
        url: { type: String },
      },
    ],
    featured: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Fallback auto-slug hook
projectSchema.pre("save", function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  }
  if (!this.repositoryUrl && this.githubUrl) {
    this.repositoryUrl = this.githubUrl;
  }
});

const Project = mongoose.model("Project", projectSchema);
export default Project;
