const Feedback = require("../models/Feedback");

// @desc Submit feedback
// @route POST /api/feedback
const addFeedback = async (req, res) => {
  try {
    const { subject, message, rating } = req.body;

    if (!subject?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required.",
      });
    }

    const numericRating = Number(rating ?? 5);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    const feedback = await Feedback.create({
      user: req.user._id,
      subject: subject.trim(),
      message: message.trim(),
      rating: numericRating,
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully.",
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc Get logged-in user's feedback
// @route GET /api/feedback
const getMyFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc Get all feedback (Admin)
// @route GET /api/feedback/admin
const getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc Update feedback status (Admin)
// @route PATCH /api/feedback/admin/:id/status
const updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["pending", "reviewed", "resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feedback status.",
      });
    }

    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    feedback.status = status;
    await feedback.save();

    res.status(200).json({
      success: true,
      message: "Feedback status updated successfully.",
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addFeedback,
  getMyFeedback,
  getAllFeedback,
  updateFeedbackStatus,
};
