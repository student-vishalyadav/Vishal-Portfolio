const express = require("express");
const {
  create_experience,
  get_experiences,
  get_experience_by_id,
  update_experience,
  delete_experience,
} = require("../controller/experience.controller");

const router = express.Router();

const { authMiddleware } = require("../middleware/authMiddleware");
const {
  validate,
  experienceCreateSchema,
  experienceUpdateSchema,
} = require("../middleware/validation.middleware");

// Protect all experience routes
router.use(authMiddleware);

router.post("/", validate(experienceCreateSchema), create_experience);
router.get("/", get_experiences);
router.get("/:id", get_experience_by_id);
router.put("/:id", validate(experienceUpdateSchema), update_experience);
router.delete("/:id", delete_experience);

module.exports = router;
