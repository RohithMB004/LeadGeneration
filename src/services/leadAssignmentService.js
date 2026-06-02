const Lead = require("../models/Lead");
const User = require("../models/User");
const LeadActivity = require("../models/LeadActivity");

const assignLead = async ({ leadId, assignedTo, performedBy }) => {
  const lead = await Lead.findById(leadId);
  if (!lead) {
    throw new Error("Lead not found");
  }

  let employeeId = assignedTo;

  if (!employeeId) {
    const employee = await User.findOne({
      role: "Employee",
      isActive: true,
    }).sort({ assignedLeadsCount: 1 });

    if (!employee) {
      throw new Error("No available employees to assign");
    }
    employeeId = employee._id;
  }

  const employee = await User.findById(employeeId);
  if (!employee || employee.role !== "Employee") {
    throw new Error("Invalid employee. Must assign to a user with Employee role.");
  }

  if (!employee.isActive) {
    throw new Error("Cannot assign lead to a deactivated employee.");
  }

  lead.assignedTo = employeeId;
  await lead.save();

  employee.assignedLeadsCount = (employee.assignedLeadsCount || 0) + 1;
  await employee.save();

  await LeadActivity.create({
    leadId: lead._id,
    performedBy,
    activityType: "ASSIGNED",
    remarks: `Lead assigned to ${employee.name}`,
  });

  return lead;
};

module.exports = { assignLead };
