const express = require("express");
const router = express.Router();

const {
  addLiability,
  getLiabilities,
  updateLiability,
  deleteLiability,
  getNetWorthOverview,
  saveNetWorthSnapshot,
} = require("../controllers/netWorthController");

const { protect } = require("../middleware/authMiddleware");

router.get("/overview", protect, getNetWorthOverview);
router.post("/snapshot", protect, saveNetWorthSnapshot);

router.route("/liabilities")
  .post(protect, addLiability)
  .get(protect, getLiabilities);

router.route("/liabilities/:id")
  .put(protect, updateLiability)
  .delete(protect, deleteLiability);

module.exports = router;