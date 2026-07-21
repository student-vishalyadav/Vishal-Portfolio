const Joi = require("joi");

const categoryValues = ["frontend", "backend", "fullstack", "mobile", "ui-ux", "other"];
const skillCategoryValues = [
  "frontend",
  "backend",
  "database",
  "devops",
  "tools",
  "language",
  "other",
];

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    allowUnknown: false,
    convert: true,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: "Please correct the highlighted fields.",
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  next();
};

const password = Joi.string()
  .min(8)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/)
  .messages({
    "string.pattern.base":
      "Password must include uppercase, lowercase, number, and special character.",
  });

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).pattern(/^[a-zA-Z\s]+$/).required(),
  email: Joi.string().trim().lowercase().email().max(100).required(),
  password: password.required(),
  role: Joi.string().trim().lowercase().valid("user", "admin").required(),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(100).required(),
  password: Joi.string().required(),
  role: Joi.string().trim().lowercase().valid("user", "admin").required(),
});

const projectFields = {
  title: Joi.string().trim().min(3).max(100),
  description: Joi.string().trim().min(20).max(1000),
  techStack: Joi.array().items(Joi.string().trim().min(2).max(40)).min(1).max(20),
  image: Joi.string().trim().uri({ scheme: ["http", "https"] }),
  github: Joi.string().trim().allow("").uri({ scheme: ["http", "https"] }),
  liveDemo: Joi.string().trim().allow("").uri({ scheme: ["http", "https"] }),
  featured: Joi.boolean(),
  category: Joi.string().trim().lowercase().valid(...categoryValues),
};

const projectCreateSchema = Joi.object(projectFields).fork(
  ["title", "description", "techStack", "image", "category"],
  (field) => field.required(),
);
const projectUpdateSchema = Joi.object(projectFields).min(1);

const skillFields = {
  name: Joi.string().trim().min(2).max(50),
  icon: Joi.string().trim().max(120),
  category: Joi.string().trim().lowercase().valid(...skillCategoryValues),
};

const skillCreateSchema = Joi.object(skillFields).fork(
  ["name", "icon", "category"],
  (field) => field.required(),
);
const skillUpdateSchema = Joi.object(skillFields).min(1);

const experienceFields = {
  position: Joi.string().trim().min(2).max(100),
  duration: Joi.string().trim().min(3).max(80),
  description: Joi.string().trim().min(20).max(1500),
};

const experienceCreateSchema = Joi.object(experienceFields).fork(
  ["position", "duration", "description"],
  (field) => field.required(),
);
const experienceUpdateSchema = Joi.object(experienceFields).min(1);

const contactFields = {
  name: Joi.string().trim().min(2).max(50),
  email: Joi.string().trim().lowercase().email().max(100),
  subject: Joi.string().trim().min(3).max(120),
  message: Joi.string().trim().min(10).max(2000),
  isRead: Joi.boolean(),
};

const contactCreateSchema = Joi.object(contactFields).fork(
  ["name", "email", "subject", "message"],
  (field) => field.required(),
);
const contactUpdateSchema = Joi.object(contactFields).min(1);

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  projectCreateSchema,
  projectUpdateSchema,
  skillCreateSchema,
  skillUpdateSchema,
  experienceCreateSchema,
  experienceUpdateSchema,
  contactCreateSchema,
  contactUpdateSchema,
};
