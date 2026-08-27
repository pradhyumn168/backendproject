const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add a job title"],
      trim: true
    },
    companyName: {
      type: String,
      required: [true, "Please add a company name"],
      trim: true
    },
    description: {
      type: String,
      required: [true, "Please add a job description"]
    },
    location: {
      type: String,
      required: [true, "Please add a location"]
    },
    employmentType: {
      type: String,
      enum: ["full-time", "part-time", "internship", "contract"],
      default: "full-time"
    },
    salary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: "INR" }
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    experienceRequired: {
      type: Number,
      default: 0
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    applicationDeadline: {
      type: Date
    },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
