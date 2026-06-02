const manualSource = require("./sources/manualSource");
const websiteSource = require("./sources/websiteSource");
const socialMediaSource = require("./sources/socialMediaSource");
const jobPortalSource = require("./sources/jobPortalSource");

const generateLead = async (sourceType, data, userId) => {
  switch (sourceType) {
    case "Manual":
      return manualSource.generate(data, userId);
    case "Website":
      return websiteSource.generate(data, userId);
    case "Social Media":
      return socialMediaSource.generate(data, userId);
    case "Job Portal":
      return jobPortalSource.generate(data, userId);
    default:
      throw new Error(`Unknown lead source type: ${sourceType}`);
  }
};

const getAvailableSources = () => {
  return [
    { name: "Manual", type: "Form", description: "Manually enter lead details" },
    { name: "Website", type: "Form", description: "Leads captured from website forms" },
    { name: "Social Media", type: "API", description: "Leads collected from social media platforms" },
    { name: "Job Portal", type: "API", description: "Leads gathered from job portal platforms" },
  ];
};

module.exports = { generateLead, getAvailableSources };
