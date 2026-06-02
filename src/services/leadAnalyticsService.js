const Lead = require("../models/Lead");

const getSourceSummary = async () => {
  return await Lead.aggregate([
    {
      $lookup: {
        from: "leadsources",
        localField: "source",
        foreignField: "_id",
        as: "sourceInfo",
      },
    },
    { $unwind: "$sourceInfo" },
    {
      $group: {
        _id: { name: "$sourceInfo.sourceName", type: "$sourceInfo.sourceType" },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    {
      $project: {
        _id: 0,
        sourceName: "$_id.name",
        sourceType: "$_id.type",
        count: 1,
      },
    },
  ]);
};

const getLocationSummary = async () => {
  return await Lead.aggregate([
    {
      $group: {
        _id: { $ifNull: ["$location", "Unknown"] },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    {
      $project: {
        _id: 0,
        location: "$_id",
        count: 1,
      },
    },
  ]);
};

const getIndustrySummary = async () => {
  return await Lead.aggregate([
    {
      $group: {
        _id: { $ifNull: ["$industry", "Unknown"] },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    {
      $project: {
        _id: 0,
        industry: "$_id",
        count: 1,
      },
    },
  ]);
};

const getTopPerformingSource = async () => {
  const result = await Lead.aggregate([
    {
      $lookup: {
        from: "leadsources",
        localField: "source",
        foreignField: "_id",
        as: "sourceInfo",
      },
    },
    { $unwind: "$sourceInfo" },
    {
      $group: {
        _id: "$sourceInfo.sourceName",
        totalLeads: { $sum: 1 },
        convertedLeads: {
          $sum: { $cond: [{ $eq: ["$status", "CONVERTED"] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        sourceName: "$_id",
        totalLeads: 1,
        convertedLeads: 1,
        conversionRate: {
          $cond: [
            { $gt: ["$totalLeads", 0] },
            { $round: [{ $multiply: [{ $divide: ["$convertedLeads", "$totalLeads"] }, 100] }, 2] },
            0,
          ],
        },
      },
    },
    { $sort: { conversionRate: -1 } },
  ]);
  return result;
};

const getStatusSummary = async () => {
  return await Lead.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        status: "$_id",
        count: 1,
      },
    },
  ]);
};

const getConversionMetrics = async () => {
  const total = await Lead.countDocuments();
  const converted = await Lead.countDocuments({ status: "CONVERTED" });
  const rejected = await Lead.countDocuments({ status: "REJECTED" });
  const qualified = await Lead.countDocuments({ status: "QUALIFIED" });
  const contacted = await Lead.countDocuments({ status: "CONTACTED" });
  const followUp = await Lead.countDocuments({ status: "FOLLOW_UP" });
  const newLeads = await Lead.countDocuments({ status: "NEW" });

  return {
    total,
    converted,
    rejected,
    qualified,
    contacted,
    followUp,
    new: newLeads,
    conversionRate: total > 0 ? Number(((converted / total) * 100).toFixed(2)) : 0,
    rejectionRate: total > 0 ? Number(((rejected / total) * 100).toFixed(2)) : 0,
  };
};

module.exports = { getSourceSummary, getLocationSummary, getIndustrySummary, getTopPerformingSource, getStatusSummary, getConversionMetrics };
