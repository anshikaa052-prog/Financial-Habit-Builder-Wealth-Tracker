
const express = require("express");
const router = express.Router();

const { getMonthlySummary } = require("../controllers/summaryController");
const { protect } = require("../middleware/authMiddleware");

router.get("/monthly", protect, getMonthlySummary);

module.exports = router;
