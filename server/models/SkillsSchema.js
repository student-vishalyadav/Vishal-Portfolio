const mongoose = require("mongoose");

const categoryValues = ["frontend", "backend", "database", "devops", "tools", "language", "other"];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add the skill name"],
      trim: true,
      unique: true,
      minlength: [2, "The skill name looks a little too short"],
      maxlength: [50, "Please keep the skill name under 50 characters"],
      index: true,
    },
    icon: {
      type: String,
      required: [true, "Please add an icon for this skill"],
      trim: true,
      maxlength: [120, "Please keep the icon value under 120 characters"],
    },
    category: {
      type: String,
      required: [true, "Please choose a category for this skill"],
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

skillSchema.virtual("label").get(function () {
  return `${this.name} - ${this.category}`;
});

skillSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Skill", skillSchema);
