
const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
  getUserProfile,
  updateFinancialProfile,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get authenticated user
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "User authenticated successfully!",
    user: req.user,
  });
});

// Get financial profile
router.get("/profile", protect, getUserProfile);

// Update financial profile
router.put("/profile", protect, updateFinancialProfile);

module.exports = router;
