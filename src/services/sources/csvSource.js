const csv = require("csv-parser");
const { Readable } = require("stream");
const Lead = require("../../models/Lead");
const LeadActivity = require("../../models/LeadActivity");
const { getLeadSourceByName } = require("./sourceHelper");

const parseCSVBuffer = (buffer) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(buffer.toString());
    stream
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", reject);
  });
};

const importFromCSV = async (buffer, userId) => {
  const records = await parseCSVBuffer(buffer);
  const source = await getLeadSourceByName("CSV Import", "CSV Import");

  const results = {
    total: records.length,
    imported: 0,
    duplicates: 0,
    skipped: 0,
    errors: [],
  };

  for (const record of records) {
    try {
      if (!record.name || !record.email || !record.phone) {
        results.skipped++;
        results.errors.push(
          `Row missing required fields (name, email, phone): ${JSON.stringify(record)}`
        );
        continue;
      }

      const existing = await Lead.findOne({
        $or: [{ email: record.email.trim().toLowerCase() }, { phone: record.phone.trim() }],
      });

      if (existing) {
        results.duplicates++;
        continue;
      }

      await Lead.create({
        name: record.name.trim(),
        email: record.email.trim().toLowerCase(),
        phone: record.phone.trim(),
        source: source._id,
        industry: (record.industry || "").trim(),
        location: (record.location || "").trim(),
        status: "NEW",
        score: parseInt(record.score) || 0,
        createdBy: userId,
      });

      results.imported++;
    } catch (err) {
      results.skipped++;
      results.errors.push(`Error processing record: ${err.message}`);
    }
  }

  if (results.imported > 0) {
    await LeadActivity.create({
      performedBy: userId,
      activityType: "CREATED",
      remarks: `CSV Import completed: ${results.imported} imported, ${results.duplicates} duplicates, ${results.errors.length} errors`,
    });
  }

  return results;
};

module.exports = { importFromCSV };
