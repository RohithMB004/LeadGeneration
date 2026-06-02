const mongoose = require("mongoose");

const leadSourceSchema = new mongoose.Schema(
  {
    sourceName: {
      type: String,
      required: [true, "Source name is required"],
      unique: true,
      trim: true,
    },

    sourceType: {
      type: String,
      required: true,
      enum: [
        "Website",
        "Social Media",
        "Job Portal",
        "Form",
        "Manual",
        "CSV Import",
        "Email",
      ],
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("LeadSource", leadSourceSchema);