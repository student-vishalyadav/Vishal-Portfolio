const express = require("express");
const {
  create_project,
  get_project_by_id,
  get_projects,
  update_project,
  delete_project,
} = require("../controller/projects.controller");
const router = express.Router();

const { authMiddleware } = require("../middleware/authMiddleware");
const {
  validate,
  projectCreateSchema,
  projectUpdateSchema,
} = require("../middleware/validation.middleware");

// Protect all project routes
router.use(authMiddleware);

router.post("/create", validate(projectCreateSchema), create_project);
router.get("/getprojects", get_projects);
router.get("/getprojects/:id", get_project_by_id);
router.put("/updateprojects/:id", validate(projectUpdateSchema), update_project);
router.delete("/deleteprojects/:id", delete_project);

module.exports = router;
