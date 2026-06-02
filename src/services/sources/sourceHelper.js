const LeadSource = require("../../models/LeadSource");

const getLeadSourceByName = async (name, type = "Manual") => {
  let source = await LeadSource.findOne({ sourceName: name });
  if (!source) {
    source = await LeadSource.create({
      sourceName: name,
      sourceType: type,
      description: `Auto-created source for ${name}`,
    });
  }
  return source;
};

module.exports = { getLeadSourceByName };
