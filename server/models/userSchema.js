const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const passwordMessage =
  "Please use a stronger password with uppercase, lowercase, number, and special character";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please tell us your name"],
      trim: true,
      minlength: [2, "Your name looks a little too short"],
      maxlength: [50, "Please keep your name under 50 characters"],
      match: [
        /^[a-zA-Z\s]+$/,
        "Please use only letters and spaces in your name",
      ],
    },
    email: {
      type: String,
      required: [true, "Please add your email address"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      maxlength: [100, "That email looks too long. Please check it once"],
      match: [/^\S+@\S+\.\S+$/, "Please enter a real email address"],
    },
    password: {
      type: String,
      required: [true, "Please create a password"],
      minlength: [8, "Please use at least 8 characters for your password"],
      select: false,
      validate: {
        validator(password) {
          return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/.test(
            password,
          );
        },
        message: passwordMessage,
      },
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin"],
        message: "Please choose a valid role: user or admin",
      },
      default: "user",
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

userSchema.virtual("profileLabel").get(function () {
  return `${this.name} (${this.role})`;
});

userSchema.set("toJSON", {
  virtuals: true,
  transform(doc, ret) {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);
