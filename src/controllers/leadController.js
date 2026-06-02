const Lead = require("../models/Lead");
const LeadActivity = require("../models/LeadActivity");
const { assignLead } = require("../services/leadAssignmentService");
const { filterLeads } = require("../services/leadFilterService");
const csvSource = require("../services/sources/csvSource");

const createLead = async (req, res, next) => {
  try {
    const { name, email, phone, source, industry, location, score } = req.body;

    const existingLead = await Lead.findOne({
      $or: [{ email }, { phone }],
    });
    if (existingLead) {
      res.status(400);
      throw new Error(
        existingLead.email === email
          ? "A lead with this email already exists"
          : "A lead with this phone number already exists"
      );
    }

    const lead = await Lead.create({
      name,
      email,
      phone,
      source,
      industry,
      location,
      score,
      createdBy: req.user._id,
      assignedTo: req.user.role === "Employee" || req.user.role === "Recruiter" ? req.user._id : undefined,
    });

    await LeadActivity.create({
      leadId: lead._id,
      performedBy: req.user._id,
      activityType: "CREATED",
      remarks: "Lead created",
    });

    const populatedLead = await Lead.findById(lead._id)
      .populate("source", "sourceName sourceType")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      data: populatedLead,
    });
  } catch (error) {
    next(error);
  }
};

const getLeads = async (req, res, next) => {
  try {
    const filters = { ...req.query };
    const result = await filterLeads(filters, req.user);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate("source", "sourceName sourceType")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    if (
      (req.user.role === "Employee" || req.user.role === "Recruiter") &&
      lead.assignedTo &&
      lead.assignedTo._id.toString() !== req.user._id.toString()
    ) {
      res.status(403);
      throw new Error("Not authorized to view this lead");
    }

    res.json({
      success: true,
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    const { name, email, phone, source, industry, location, score } = req.body;

    if (email && email !== lead.email) {
      const emailExists = await Lead.findOne({ email, _id: { $ne: lead._id } });
      if (emailExists) {
        res.status(400);
        throw new Error("A lead with this email already exists");
      }
    }

    if (phone && phone !== lead.phone) {
      const phoneExists = await Lead.findOne({ phone, _id: { $ne: lead._id } });
      if (phoneExists) {
        res.status(400);
        throw new Error("A lead with this phone number already exists");
      }
    }

    lead.name = name || lead.name;
    lead.email = email || lead.email;
    lead.phone = phone || lead.phone;
    lead.source = source || lead.source;
    lead.industry = industry !== undefined ? industry : lead.industry;
    lead.location = location !== undefined ? location : lead.location;
    lead.score = score !== undefined ? score : lead.score;

    const updatedLead = await lead.save();

    const populatedLead = await Lead.findById(updatedLead._id)
      .populate("source", "sourceName sourceType")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.json({
      success: true,
      data: populatedLead,
    });
  } catch (error) {
    next(error);
  }
};

const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    await LeadActivity.deleteMany({ leadId: lead._id });
    await lead.deleteOne();

    res.json({
      success: true,
      message: "Lead deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateLeadStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    const oldStatus = lead.status;
    lead.status = status;
    await lead.save();

    await LeadActivity.create({
      leadId: lead._id,
      performedBy: req.user._id,
      activityType: "STATUS_CHANGED",
      remarks: `Status changed from ${oldStatus} to ${status}`,
    });

    const populatedLead = await Lead.findById(lead._id)
      .populate("source", "sourceName sourceType")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.json({
      success: true,
      data: populatedLead,
    });
  } catch (error) {
    next(error);
  }
};

const assignLeadToEmployee = async (req, res, next) => {
  try {
    const { assignedTo } = req.body;

    const lead = await assignLead({
      leadId: req.params.id,
      assignedTo,
      performedBy: req.user._id,
    });

    const populatedLead = await Lead.findById(lead._id)
      .populate("source", "sourceName sourceType")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.json({
      success: true,
      data: populatedLead,
    });
  } catch (error) {
    next(error);
  }
};

const importCSV = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error("CSV file is required");
    }

    const results = await csvSource.importFromCSV(req.file.buffer, req.user._id);

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  updateLeadStatus,
  assignLeadToEmployee,
  importCSV,
};
