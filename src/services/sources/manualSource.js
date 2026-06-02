const Lead = require("../../models/Lead");
const LeadActivity = require("../../models/LeadActivity");
const { getLeadSourceByName } = require("./sourceHelper");

const generate = async (data, userId) => {
  const source = await getLeadSourceByName("Manual Entry", "Manual");

  const existingLead = await Lead.findOne({
    $or: [{ email: data.email }, { phone: data.phone }],
  });
  if (existingLead) {
    throw new Error(
      existingLead.email === data.email
        ? "A lead with this email already exists"
        : "A lead with this phone number already exists"
    );
  }

  const lead = await Lead.create({
    name: data.name,
    email: data.email,
    phone: data.phone,
    source: source._id,
    industry: data.industry || "",
    location: data.location || "",
    status: data.status || "NEW",
    score: data.score || 0,
    createdBy: userId,
  });

  await LeadActivity.create({
    leadId: lead._id,
    performedBy: userId,
    activityType: "CREATED",
    remarks: "Lead created via Manual Entry",
  });

  return await Lead.findById(lead._id)
    .populate("source", "sourceName sourceType")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");
};

module.exports = { generate };
