const express = require("express");
const router = express.Router();

const {
  addInvestment,
  getInvestments,
  updateInvestment,
  deleteInvestment,
  addTransaction,
  getTransactions,
} = require("../controllers/investmentController");

const { protect } = require("../middleware/authMiddleware");

router.route("/")
  .get(protect, getInvestments)
  .post(protect, addInvestment);

router.route("/:id")
  .put(protect, updateInvestment)
  .delete(protect, deleteInvestment);

router.route("/transactions")
  .get(protect, getTransactions)
  .post(protect, addTransaction);

module.exports = router;
