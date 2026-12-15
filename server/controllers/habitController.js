
const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");

const getDateRange = (dateString) => {
  const date = dateString
    ? new Date(`${dateString}T00:00:00.000Z`)
    : new Date();

  const start = new Date(date);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return { start, end };
};

const calculateStreak = (logs) => {
  const completedDates = new Set(
    logs.map((log) => new Date(log.completedAt).toISOString().slice(0, 10))
  );

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const todayKey = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  let current = completedDates.has(todayKey) ? today : yesterday;
  let streak = 0;

  while (completedDates.has(current.toISOString().slice(0, 10))) {
    streak++;
    current.setUTCDate(current.getUTCDate() - 1);
  }

  return streak;
};

const addHabit = async (req, res) => {
  try {
    const { title, description, category, frequency, targetAmount } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Habit title is required.",
      });
    }

    const habit = await Habit.create({
      user: req.user._id,
      title: title.trim(),
      description,
      category,
      frequency,
      targetAmount: Number(targetAmount) || 0,
    });

    res.status(201).json({
      success: true,
      message: "Habit created successfully.",
      habit,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({
      user: req.user._id,
      isActive: true,
    }).sort({ createdAt: -1 });

    const todayRange = getDateRange();

    const result = await Promise.all(
      habits.map(async (habit) => {
        const logs = await HabitLog.find({
          habit: habit._id,
          user: req.user._id,
        }).sort({ completedAt: -1 });

        const completedToday = logs.some(
          (log) =>
            log.completedAt >= todayRange.start &&
            log.completedAt < todayRange.end
        );

        return {
          ...habit.toObject(),
          completedToday,
          streak: calculateStreak(logs),
          totalCompletions: logs.length,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: result.length,
      habits: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: "Habit not found.",
      });
    }

    const { title, description, category, frequency, targetAmount } = req.body;

    if (title !== undefined) habit.title = title.trim();
    if (description !== undefined) habit.description = description;
    if (category !== undefined) habit.category = category;
    if (frequency !== undefined) habit.frequency = frequency;
    if (targetAmount !== undefined) {
      habit.targetAmount = Number(targetAmount);
    }

    await habit.save();

    res.status(200).json({
      success: true,
      message: "Habit updated successfully.",
      habit,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: "Habit not found.",
      });
    }

    await HabitLog.deleteMany({
      habit: habit._id,
      user: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: "Habit deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const completeHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id,
      isActive: true,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: "Habit not found.",
      });
    }

    const { start, end } = getDateRange(req.body.date);

    const existingLog = await HabitLog.findOne({
      habit: habit._id,
      user: req.user._id,
      completedAt: { $gte: start, $lt: end },
    });

    if (existingLog) {
      return res.status(409).json({
        success: false,
        message: "This habit is already completed for this day.",
      });
    }

    const log = await HabitLog.create({
      user: req.user._id,
      habit: habit._id,
      completedAt: start,
      note: req.body.note || "",
    });

    res.status(201).json({
      success: true,
      message: "Habit marked as completed!",
      log,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addHabit,
  getHabits,
  updateHabit,
  deleteHabit,
  completeHabit,
};
