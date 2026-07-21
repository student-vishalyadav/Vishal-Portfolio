const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const {
  validate,
  skillCreateSchema,
  skillUpdateSchema,
} = require("../middleware/validation.middleware");
const {
  create_skill,
  get_skills,
  get_skill_by_id,
  update_skill,
  delete_skill,
} = require("../controller/skills.controller");

// Protect all skills routes
router.use(authMiddleware);

router.post("/", validate(skillCreateSchema), create_skill);
router.get("/", get_skills);
router.get("/:id", get_skill_by_id);
router.put("/:id", validate(skillUpdateSchema), update_skill);
router.delete("/:id", delete_skill);

module.exports = router;
