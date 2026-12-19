const express = require("express");
const {
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getUserAnalytics,
} = require("../controllers/userController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", getAllUsers);
router.get("/analytics", getUserAnalytics);
router.patch("/:id/status", updateUserStatus);
router.delete("/:id", deleteUser);

module.exports = router;