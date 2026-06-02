const {
  getStats,
  getSourceStats,
  getStatusStats,
  getIndustryStats,
  getAssignedPerUserStats,
  getConversionStats,
} = require("../services/dashboardService");

const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

const getSourceStatsHandler = async (req, res, next) => {
  try {
    const stats = await getSourceStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

const getStatusStatsHandler = async (req, res, next) => {
  try {
    const stats = await getStatusStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

const getIndustryStatsHandler = async (req, res, next) => {
  try {
    const stats = await getIndustryStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

const getAssignedPerUserStatsHandler = async (req, res, next) => {
  try {
    const stats = await getAssignedPerUserStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

const getConversionStatsHandler = async (req, res, next) => {
  try {
    const stats = await getConversionStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getSourceStats: getSourceStatsHandler,
  getStatusStats: getStatusStatsHandler,
  getIndustryStats: getIndustryStatsHandler,
  getAssignedPerUserStats: getAssignedPerUserStatsHandler,
  getConversionStats: getConversionStatsHandler,
};
