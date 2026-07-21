const express = require("express");
const {
  create_contact,
  get_contacts,
  get_contact_by_id,
  update_contact,
  delete_contact,
} = require("../controller/contect.controller");
const {
  validate,
  contactCreateSchema,
  contactUpdateSchema,
} = require("../middleware/validation.middleware");
const router = express.Router();

router.post("/", validate(contactCreateSchema), create_contact);
router.get("/", get_contacts);
router.get("/:id", get_contact_by_id);
router.put("/:id", validate(contactUpdateSchema), update_contact);
router.delete("/:id", delete_contact);

module.exports = router;
