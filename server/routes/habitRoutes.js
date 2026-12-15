
const express = require("express");
const router = express.Router();

const {
  addHabit,
  getHabits,
  updateHabit,
  deleteHabit,
  completeHabit,
} = require("../controllers/habitController");

const { protect } = require("../middleware/authMiddleware");

router.route("/")
  .post(protect, addHabit)
  .get(protect, getHabits);

router.route("/:id")
  .put(protect, updateHabit)
  .delete(protect, deleteHabit);

router.post("/:id/complete", protect, completeHabit);

module.exports = router;
