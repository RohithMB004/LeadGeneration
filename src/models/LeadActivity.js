const mongoose = require("mongoose");
const { ACTIVITY_TYPES } = require("../utils/constants");

const leadActivitySchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      default: null,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Performed by is required"],
    },
    activityType: {
      type: String,
      enum: Object.values(ACTIVITY_TYPES),
      required: [true, "Activity type is required"],
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LeadActivity", leadActivitySchema);
