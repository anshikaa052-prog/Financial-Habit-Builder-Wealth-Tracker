const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
  getUserProfile,
  updateFinancialProfile,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const {
  loginLimiter,
  registerLimiter,
} = require("../middleware/securityMiddleware");

router.post("/register", registerLimiter, registerUser);

router.post("/login", loginLimiter, loginUser);

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "User authenticated successfully!",
    user: req.user,
  });
});

router.get("/profile", protect, getUserProfile);

router.put("/profile", protect, updateFinancialProfile);

module.exports = router;
