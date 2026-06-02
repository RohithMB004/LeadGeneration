const analyticsService = require("../services/leadAnalyticsService");

const getSourceSummary = async (req, res, next) => {
  try {
    const data = await analyticsService.getSourceSummary();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getLocationSummary = async (req, res, next) => {
  try {
    const data = await analyticsService.getLocationSummary();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getIndustrySummary = async (req, res, next) => {
  try {
    const data = await analyticsService.getIndustrySummary();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getTopPerformingSource = async (req, res, next) => {
  try {
    const data = await analyticsService.getTopPerformingSource();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const [sourceSummary, locationSummary, industrySummary, topSource, statusSummary, conversionMetrics] = await Promise.all([
      analyticsService.getSourceSummary(),
      analyticsService.getLocationSummary(),
      analyticsService.getIndustrySummary(),
      analyticsService.getTopPerformingSource(),
      analyticsService.getStatusSummary(),
      analyticsService.getConversionMetrics(),
    ]);

    res.json({
      success: true,
      data: {
        leadCountBySource: sourceSummary,
        leadCountByStatus: statusSummary,
        leadCountByLocation: locationSummary,
        leadCountByIndustry: industrySummary,
        topPerformingSource: topSource[0] || null,
        conversionMetrics,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSourceSummary, getLocationSummary, getIndustrySummary, getTopPerformingSource, getAnalytics };
