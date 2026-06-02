const LeadSource = require("../models/LeadSource");
const Lead = require("../models/Lead");

const createLeadSource = async (req, res, next) => {
  try {
    const { sourceName, sourceType, description } = req.body;

    const existing = await LeadSource.findOne({ sourceName });
    if (existing) {
      res.status(400);
      throw new Error("Lead source with this name already exists");
    }

    const source = await LeadSource.create({ sourceName, sourceType, description });

    res.status(201).json({
      success: true,
      data: source,
    });
  } catch (error) {
    next(error);
  }
};

const getLeadSources = async (req, res, next) => {
  try {
    const sources = await LeadSource.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      data: sources,
    });
  } catch (error) {
    next(error);
  }
};

const updateLeadSource = async (req, res, next) => {
  try {
    const source = await LeadSource.findById(req.params.id);
    if (!source) {
      res.status(404);
      throw new Error("Lead source not found");
    }

    const { sourceName, sourceType, description, active } = req.body;

    if (sourceName && sourceName !== source.sourceName) {
      const nameExists = await LeadSource.findOne({
        sourceName,
        _id: { $ne: source._id },
      });
      if (nameExists) {
        res.status(400);
        throw new Error("Lead source with this name already exists");
      }
    }

    source.sourceName = sourceName || source.sourceName;
    source.sourceType = sourceType || source.sourceType;
    source.description = description !== undefined ? description : source.description;
    source.active = active !== undefined ? active : source.active;

    const updated = await source.save();

    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteLeadSource = async (req, res, next) => {
  try {
    const source = await LeadSource.findById(req.params.id);
    if (!source) {
      res.status(404);
      throw new Error("Lead source not found");
    }

    const leadsUsingSource = await Lead.countDocuments({ source: source._id });
    if (leadsUsingSource > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete source. ${leadsUsingSource} lead(s) are using this source.`
      );
    }

    await source.deleteOne();

    res.json({
      success: true,
      message: "Lead source deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLeadSource,
  getLeadSources,
  updateLeadSource,
  deleteLeadSource,
};
