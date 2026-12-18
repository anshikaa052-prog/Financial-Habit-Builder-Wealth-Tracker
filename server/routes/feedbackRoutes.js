const express = require("express");
const router = express.Router();

const {
  addFeedback,
  getMyFeedback,
  getAllFeedback,
  updateFeedbackStatus,
} = require("../controllers/feedbackController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/admin", protect, adminOnly, getAllFeedback);
router.patch("/admin/:id/status", protect, adminOnly, updateFeedbackStatus);

router.route("/")
  .post(protect, addFeedback)
  .get(protect, getMyFeedback);

module.exports = router;
