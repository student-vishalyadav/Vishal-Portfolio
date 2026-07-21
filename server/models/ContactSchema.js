const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please tell us your name"],
      trim: true,
      minlength: [2, "Your name looks a little too short"],
      maxlength: [50, "Please keep your name under 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Please add your email address"],
      lowercase: true,
      trim: true,
      maxlength: [100, "That email looks too long. Please check it once"],
      match: [/^\S+@\S+\.\S+$/, "Please enter a real email address"],
    },
    subject: {
      type: String,
      required: [true, "Please add a subject"],
      trim: true,
      minlength: [3, "The subject looks a little too short"],
      maxlength: [120, "Please keep the subject under 120 characters"],
    },
    message: {
      type: String,
      required: [true, "Please write your message"],
      trim: true,
      minlength: [10, "Please write a little more in your message"],
      maxlength: [2000, "Please keep the message under 2000 characters"],
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

contactSchema.virtual("fromLabel").get(function () {
  return `${this.name} <${this.email}>`;
});

contactSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Contact", contactSchema);
