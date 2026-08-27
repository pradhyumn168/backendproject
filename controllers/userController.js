const User = require("../models/User");

// @route  GET /api/users/profile
const getProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: req.user
    });
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, skills, experience, education } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // role is intentionally not updatable from this route
    if (name !== undefined) user.name = name;
    if (skills !== undefined) user.skills = skills;
    if (experience !== undefined) user.experience = experience;
    if (education !== undefined) user.education = education;

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };
