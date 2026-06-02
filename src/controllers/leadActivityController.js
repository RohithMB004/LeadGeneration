const LeadActivity = require("../models/LeadActivity");
const Lead = require("../models/Lead");

const createActivity = async (req, res, next) => {
  try {
    const { leadId, activityType, remarks } = req.body;

    const lead = await Lead.findById(leadId);
    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    const activity = await LeadActivity.create({
      leadId,
      performedBy: req.user._id,
      activityType,
      remarks,
    });

    const populatedActivity = await LeadActivity.findById(activity._id)
      .populate("performedBy", "name email")
      .populate("leadId", "name email");

    res.status(201).json({
      success: true,
      data: populatedActivity,
    });
  } catch (error) {
    next(error);
  }
};

const getActivitiesByLead = async (req, res, next) => {
  try {
    const activities = await LeadActivity.find({ leadId: req.params.leadId })
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createActivity, getActivitiesByLead };
