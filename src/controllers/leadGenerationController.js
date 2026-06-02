const leadGenerationService = require("../services/leadGenerationService");

const getAvailableSources = async (req, res, next) => {
  try {
    const sources = leadGenerationService.getAvailableSources();
    res.json({
      success: true,
      data: {
        sources,
        totalSources: sources.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

const generateLead = async (req, res, next) => {
  try {
    const { sourceType, ...leadData } = req.body;

    if (!sourceType) {
      res.status(400);
      throw new Error("sourceType is required. Must be one of: Manual, Website, Social Media, Job Portal");
    }

    const lead = await leadGenerationService.generateLead(sourceType, leadData, req.user._id);
    res.status(201).json({ success: true, data: lead });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAvailableSources, generateLead };
