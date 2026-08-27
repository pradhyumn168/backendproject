const Job = require("../models/Job");
const Application = require("../models/Application");

// @route  GET /api/jobs
// public route with simple filters: location, employmentType, keyword
const getJobs = async (req, res, next) => {
  try {
    const { location, employmentType, keyword } = req.query;

    const query = { status: "open" };

    if (location) {
      query.location = { $regex: location, $options: "i" };
    }

    if (employmentType) {
      query.employmentType = employmentType;
    }

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } }
      ];
    }

    const jobs = await Job.find(query)
      .populate("postedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Jobs fetched successfully",
      data: jobs
    });
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/jobs/my-jobs
const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Your jobs fetched successfully",
      data: jobs
    });
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/jobs/:id
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate("postedBy", "name email");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Job fetched successfully",
      data: job
    });
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/jobs
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      companyName,
      description,
      location,
      employmentType,
      salary,
      requiredSkills,
      experienceRequired,
      applicationDeadline
    } = req.body;

    if (!title || !companyName || !description || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, companyName, description and location"
      });
    }

    const job = await Job.create({
      title,
      companyName,
      description,
      location,
      employmentType,
      salary,
      requiredSkills,
      experienceRequired,
      applicationDeadline,
      postedBy: req.user._id // taken from the logged-in employer, not from the body
    });

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      data: job
    });
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/jobs/:id
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this job"
      });
    }

    const fields = [
      "title",
      "companyName",
      "description",
      "location",
      "employmentType",
      "salary",
      "requiredSkills",
      "experienceRequired",
      "applicationDeadline",
      "status"
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    const updatedJob = await job.save();

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      data: updatedJob
    });
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/jobs/:id
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this job"
      });
    }

    // remove applications tied to this job so we don't leave orphan records
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.status(200).json({
      success: true,
      message: "Job and related applications deleted successfully",
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/jobs/:id/applications
const getApplicationsForJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view applications for this job"
      });
    }

    const applications = await Application.find({ job: job._id })
      .populate("applicant", "name email skills experience")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Applications fetched successfully",
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getApplicationsForJob
};
