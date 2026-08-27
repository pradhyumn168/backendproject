const express = require("express");
const {
  applyForJob,
  getMyApplications,
  updateApplicationStatus
} = require("../controllers/applicationController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/", protect, authorize("jobseeker"), applyForJob);
router.get("/my", protect, authorize("jobseeker"), getMyApplications);
router.patch("/:id/status", protect, authorize("employer"), updateApplicationStatus);

module.exports = router;
