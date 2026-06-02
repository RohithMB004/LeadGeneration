const express = require("express");
const {
  getDashboardStats,
  getSourceStats,
  getStatusStats,
  getIndustryStats,
  getAssignedPerUserStats,
  getConversionStats,
} = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.get("/stats", authorize("Admin", "Manager"), getDashboardStats);
router.get("/source-stats", authorize("Admin", "Manager"), getSourceStats);
router.get("/status-stats", authorize("Admin", "Manager"), getStatusStats);
router.get("/industry-stats", authorize("Admin", "Manager"), getIndustryStats);
router.get("/assignment-stats", authorize("Admin", "Manager"), getAssignedPerUserStats);
router.get("/conversion-stats", authorize("Admin", "Manager"), getConversionStats);

module.exports = router;
