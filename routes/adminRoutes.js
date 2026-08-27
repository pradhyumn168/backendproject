const express = require("express");
const {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getAllJobs,
  getJobById,
  deleteJob
} = require("../controllers/adminController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// every route here requires an authenticated admin
router.use(protect, authorize("admin"));

router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.patch("/users/:id/status", updateUserStatus);
router.delete("/users/:id", deleteUser);

router.get("/jobs", getAllJobs);
router.get("/jobs/:id", getJobById);
router.delete("/jobs/:id", deleteJob);

module.exports = router;
