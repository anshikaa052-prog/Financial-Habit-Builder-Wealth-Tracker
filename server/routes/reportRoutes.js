const express = require("express");
const router = express.Router();

const {
  getFinancialReport,
  exportFinancialReport,
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");

router.get("/export", protect, exportFinancialReport);
router.get("/", protect, getFinancialReport);

module.exports = router;