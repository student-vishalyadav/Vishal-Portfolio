const mongoose = require("mongoose");

const urlPattern = /^https?:\/\/.+/i;
const categoryValues = ["frontend", "backend", "fullstack", "mobile", "ui-ux", "other"];

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please give this project a title"],
      trim: true,
      minlength: [3, "The project title looks a little too short"],
      maxlength: [100, "Please keep the project title under 100 characters"],
      index: true,
    },
    description: {
      type: String,
      required: [true, "Please add a short project description"],
      trim: true,
      minlength: [20, "Tell a little more about the project, at least 20 characters"],
      maxlength: [1000, "Please keep the project description under 1000 characters"],
    },
    techStack: {
      type: [
        {
          type: String,
          trim: true,
          minlength: [2, "Each technology name should have at least 2 characters"],
          maxlength: [40, "Please keep each technology name under 40 characters"],
        },
      ],
      required: [true, "Please add the technologies used in this project"],
      validate: {
        validator(techStack) {
          return Array.isArray(techStack) && techStack.length > 0 && techStack.length <= 20;
        },
        message: "Please add between 1 and 20 technologies",
      },
    },
    image: {
      type: String,
      required: [true, "Please add a project image URL"],
      trim: true,
      match: [urlPattern, "Please add a valid image URL starting with http or https"],
    },
    github: {
      type: String,
      trim: true,
      match: [urlPattern, "Please add a valid GitHub URL starting with http or https"],
      default: "",
    },
    liveDemo: {
      type: String,
      trim: true,
      match: [urlPattern, "Please add a valid live demo URL starting with http or https"],
      default: "",
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    category: {
      type: String,
      required: [true, "Please choose a category for this project"],
      enum: {
        values: categoryValues,
        message: `Please choose one category: ${categoryValues.join(", ")}`,
      },
      lowercase: true,
      trim: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

projectSchema.index({ title: "text", description: "text", techStack: "text" });

projectSchema.virtual("summary").get(function () {
  return `${this.title} - ${this.category}`;
});

projectSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Project", projectSchema);
