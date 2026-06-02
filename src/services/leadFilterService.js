const Lead = require("../models/Lead");
const mongoose = require("mongoose");

const filterLeads = async (filters, user = null) => {
  const query = {};

  if (user) {
    if (user.role === "Employee" || user.role === "Recruiter") {
      query.assignedTo = user._id;
    }
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.source) {
    if (mongoose.Types.ObjectId.isValid(filters.source)) {
      query.source = new mongoose.Types.ObjectId(filters.source);
    }
  }

  if (filters.industry) {
    query.industry = { $regex: filters.industry, $options: "i" };
  }

  if (filters.location) {
    query.location = { $regex: filters.location, $options: "i" };
  }

  if (filters.assignedTo) {
    if (mongoose.Types.ObjectId.isValid(filters.assignedTo)) {
      if (user && (user.role === "Employee" || user.role === "Recruiter")) {
        query.assignedTo = user._id;
      } else {
        query.assignedTo = new mongoose.Types.ObjectId(filters.assignedTo);
      }
    }
  }

  if (filters.score) {
    query.score = { $gte: parseInt(filters.score) };
  }

  if (filters.dateFrom || filters.dateTo) {
    query.createdAt = {};
    if (filters.dateFrom) {
      query.createdAt.$gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      query.createdAt.$lte = new Date(filters.dateTo);
    }
  }

  if (!user && filters.assignedToMe === "true" && filters.userId) {
    query.assignedTo = new mongoose.Types.ObjectId(filters.userId);
  }

  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 10;
  const skip = (page - 1) * limit;

  const leads = await Lead.find(query)
    .populate("source", "sourceName sourceType")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Lead.countDocuments(query);

  return {
    leads,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

module.exports = { filterLeads };
