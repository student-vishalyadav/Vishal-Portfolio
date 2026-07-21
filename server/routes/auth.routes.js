const express = require("express");
const { register_user, login_user } = require("../controller/auth.controller");
const {
  validate,
  registerSchema,
  loginSchema,
} = require("../middleware/validation.middleware");
const router = express.Router();

router.post("/register", validate(registerSchema), register_user);
router.post("/login", validate(loginSchema), login_user);

module.exports = router;
