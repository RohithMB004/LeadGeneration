const express = require("express");
const { body } = require("express-validator");
const {
  createActivity,
  getActivitiesByLead,
} = require("../controllers/leadActivityController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .post(
    authorize("Admin", "Manager", "Employee", "Recruiter"),
    [
      body("leadId").isMongoId().withMessage("Valid lead ID is required"),
      body("activityType")
        .isIn([
          "CREATED",
          "ASSIGNED",
          "CONTACTED",
          "FOLLOW_UP",
          "STATUS_CHANGED",
          "CONVERTED",
          "REJECTED",
        ])
        .withMessage("Invalid activity type"),
    ],
    validate,
    createActivity
  );

router
  .route("/:leadId")
  .get(authorize("Admin", "Manager", "Employee", "Recruiter"), getActivitiesByLead);

module.exports = router;
