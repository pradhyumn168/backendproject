const express = require("express");
const {
  getJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getApplicationsForJob
} = require("../controllers/jobController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// public routes
router.get("/", getJobs);

// employer-only routes (must come before /:id so "my-jobs" isn't treated as an id)
router.get("/my-jobs", protect, authorize("employer"), getMyJobs);
router.post("/", protect, authorize("employer"), createJob);
router.put("/:id", protect, authorize("employer"), updateJob);
router.delete("/:id", protect, authorize("employer"), deleteJob);
router.get("/:id/applications", protect, authorize("employer"), getApplicationsForJob);

// public route, kept after the more specific routes above
router.get("/:id", getJobById);

module.exports = router;
