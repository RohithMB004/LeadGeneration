const express = require("express");
const { body } = require("express-validator");
const multer = require("multer");
const {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  updateLeadStatus,
  assignLeadToEmployee,
  importCSV,
} = require("../controllers/leadController");
const {
  getAvailableSources,
  generateLead,
} = require("../controllers/leadGenerationController");
const {
  getSourceSummary,
  getAnalytics,
} = require("../controllers/leadAnalyticsController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(protect);

router.route("/filter").get(getLeads);

router
  .route("/")
  .post(
    authorize("Admin", "Manager", "Employee", "Recruiter"),
    [
      body("name").notEmpty().withMessage("Name is required"),
      body("email").isEmail().withMessage("Please provide a valid email"),
      body("phone").notEmpty().withMessage("Phone number is required"),
      body("source").isMongoId().withMessage("Valid source ID is required"),
    ],
    validate,
    createLead
  )
  .get(authorize("Admin", "Manager", "Employee", "Recruiter"), getLeads);

router.post(
  "/import/csv",
  authorize("Admin", "Manager", "Employee", "Recruiter"),
  upload.single("file"),
  importCSV
);

router.get(
  "/source-summary",
  authorize("Admin", "Manager"),
  getSourceSummary
);

router.get(
  "/generate",
  authorize("Admin", "Manager", "Employee", "Recruiter"),
  getAvailableSources
);

router.post(
  "/generate",
  authorize("Admin", "Manager", "Employee", "Recruiter"),
  [
    body("sourceType")
      .isIn(["Manual", "Website", "Social Media", "Job Portal"])
      .withMessage("Invalid source type"),
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("phone").notEmpty().withMessage("Phone number is required"),
  ],
  validate,
  generateLead
);

router.get(
  "/analytics",
  authorize("Admin", "Manager"),
  getAnalytics
);

router
  .route("/:id")
  .get(authorize("Admin", "Manager", "Employee", "Recruiter"), getLeadById)
  .put(authorize("Admin", "Manager"), updateLead)
  .delete(authorize("Admin"), deleteLead);

router
  .route("/:id/status")
  .put(
    authorize("Admin", "Manager", "Employee", "Recruiter"),
    [
      body("status")
        .isIn([
          "NEW",
          "CONTACTED",
          "FOLLOW_UP",
          "QUALIFIED",
          "CONVERTED",
          "REJECTED",
        ])
        .withMessage("Invalid status"),
    ],
    validate,
    updateLeadStatus
  );

router
  .route("/:id/assign")
  .put(
    authorize("Admin", "Manager"),
    [
      body("assignedTo")
        .optional()
        .isMongoId()
        .withMessage("Valid user ID is required"),
    ],
    validate,
    assignLeadToEmployee
  );

module.exports = router;
