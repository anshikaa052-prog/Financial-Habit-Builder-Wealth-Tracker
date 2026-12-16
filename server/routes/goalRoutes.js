
const express = require("express");
const router = express.Router();

const {
  addGoal,
  getGoals,
  updateGoal,
  contributeToGoal,
  deleteGoal,
} = require("../controllers/goalController");

const { protect } = require("../middleware/authMiddleware");

router.route("/")
  .post(protect, addGoal)
  .get(protect, getGoals);

router.post("/:id/contribute", protect, contributeToGoal);

router.route("/:id")
  .put(protect, updateGoal)
  .delete(protect, deleteGoal);

module.exports = router;
