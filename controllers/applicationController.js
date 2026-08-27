const Application = require("../models/Application");
const Job = require("../models/Job");

// @route  POST /api/applications
const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter, resumeUrl } = req.body;

    if (!jobId || !resumeUrl) {
      return res.status(400).json({
        success: false,
        message: "Please provide jobId and resumeUrl"
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "This job is no longer accepting applications"
      });
    }

    if (job.applicationDeadline && job.applicationDeadline < new Date()) {
      return res.status(400).json({
        success: false,
        message: "The application deadline for this job has passed"
      });
    }

    const alreadyApplied = await Application.findOne({
      job: jobId,
      applicant: req.user._id
    });

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      coverLetter,
      resumeUrl
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/applications/my
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate("job", "title companyName location status")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Your applications fetched successfully",
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// @route  PATCH /api/applications/:id/status
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["applied", "reviewing", "shortlisted", "rejected", "hired"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${allowedStatuses.join(", ")}`
      });
    }

    const application = await Application.findById(req.params.id).populate("job");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    // only the employer who owns the job can change the status
    if (application.job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application"
      });
    }

    application.status = status;
    await application.save();

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      data: application
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { applyForJob, getMyApplications, updateApplicationStatus };
