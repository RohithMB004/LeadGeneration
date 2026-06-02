const express = require("express");
const { body } = require("express-validator");
const {
  createLeadSource,
  getLeadSources,
  updateLeadSource,
  deleteLeadSource,
} = require("../controllers/leadSourceController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .post(
    authorize("Admin", "Manager"),
    [
      body("sourceName").notEmpty().withMessage("Source name is required"),
      body("sourceType")
        .isIn([
          "Website",
          "Social Media",
          "Job Portal",
          "Form",
          "Manual",
          "CSV Import",
          "Email",
        ])
        .withMessage("Invalid source type"),
    ],
    validate,
    createLeadSource
  )
  .get(authorize("Admin", "Manager", "Employee", "Recruiter"), getLeadSources);

router
  .route("/:id")
  .put(authorize("Admin", "Manager"), updateLeadSource)
  .delete(authorize("Admin"), deleteLeadSource);

module.exports = router;
