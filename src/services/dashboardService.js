const Lead = require("../models/Lead");

const getStats = async () => {
  const stats = await Lead.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const result = {
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    followUpLeads: 0,
    qualifiedLeads: 0,
    convertedLeads: 0,
    rejectedLeads: 0,
  };

  stats.forEach((stat) => {
    result.totalLeads += stat.count;
    switch (stat._id) {
      case "NEW":
        result.newLeads = stat.count;
        break;
      case "CONTACTED":
        result.contactedLeads = stat.count;
        break;
      case "FOLLOW_UP":
        result.followUpLeads = stat.count;
        break;
      case "QUALIFIED":
        result.qualifiedLeads = stat.count;
        break;
      case "CONVERTED":
        result.convertedLeads = stat.count;
        break;
      case "REJECTED":
        result.rejectedLeads = stat.count;
        break;
    }
  });

  return result;
};

const getSourceStats = async () => {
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
        _id: "$sourceInfo.sourceName",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
};

const getStatusStats = async () => {
  return await Lead.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

const getIndustryStats = async () => {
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

const getAssignedPerUserStats = async () => {
  return await Lead.aggregate([
    { $match: { assignedTo: { $ne: null } } },
    {
      $group: {
        _id: "$assignedTo",
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 1,
        count: 1,
        name: "$user.name",
        email: "$user.email",
      },
    },
    { $sort: { count: -1 } },
  ]);
};

const getConversionStats = async () => {
  const total = await Lead.countDocuments();
  const converted = await Lead.countDocuments({ status: "CONVERTED" });
  const rejected = await Lead.countDocuments({ status: "REJECTED" });
  const qualified = await Lead.countDocuments({ status: "QUALIFIED" });

  return {
    total,
    converted,
    rejected,
    qualified,
    conversionRate: total > 0 ? ((converted / total) * 100).toFixed(2) : "0.00",
    rejectionRate: total > 0 ? ((rejected / total) * 100).toFixed(2) : "0.00",
  };
};

module.exports = { getStats, getSourceStats, getStatusStats, getIndustryStats, getAssignedPerUserStats, getConversionStats };
