const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema(
  {
    position: {
      type: String,
      required: [true, "Please add your job position"],
      trim: true,
      minlength: [2, "The position looks a little too short"],
      maxlength: [100, "Please keep the position under 100 characters"],
      index: true,
    },
    duration: {
      type: String,
      required: [true, "Please add the work duration"],
      trim: true,
      minlength: [3, "Please add a clearer duration"],
      maxlength: [80, "Please keep the duration under 80 characters"],
    },
    description: {
      type: String,
      required: [true, "Please describe this experience"],
      trim: true,
      minlength: [20, "Tell a little more about this experience"],
      maxlength: [1500, "Please keep the description under 1500 characters"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

experienceSchema.virtual("summary").get(function () {
  return `${this.position} - ${this.duration}`;
});

experienceSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Experience", experienceSchema);
