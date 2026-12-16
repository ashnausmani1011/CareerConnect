
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    jobTitle: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    resumeName: {
      type: String,
      default: "No resume uploaded"
    },
    resumePath: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "Applied",
        "Shortlisted",
        "Interview Scheduled",
        "Rejected"
      ],
      default: "Applied"
    },
    interviewDate: { type: String, default: "" },
    interviewTime: { type: String, default: "" },
    interviewMode: {
      type: String,
      enum: ["Online", "In-person", ""],
      default: ""
    },
    interviewNotes: { type: String, default: "" },
    appliedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
