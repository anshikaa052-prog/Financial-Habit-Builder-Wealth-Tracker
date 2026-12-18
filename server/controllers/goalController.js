const Goal = require("../models/Goal");
const Notification = require("../models/Notification");

const addGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount, deadline } = req.body;

    if (!title?.trim() || !targetAmount || !deadline) {
      return res.status(400).json({
        success: false,
        message: "Title, target amount and deadline are required.",
      });
    }

    const target = Number(targetAmount);
    const current = Number(currentAmount || 0);
    const dueDate = new Date(deadline);

    if (!Number.isFinite(target) || target <= 0 ||
        !Number.isFinite(current) || current < 0 ||
        current > target || Number.isNaN(dueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid goal details.",
      });
    }

    const goal = await Goal.create({
      user: req.user._id,
      title: title.trim(),
      targetAmount: target,
      currentAmount: current,
      deadline: dueDate,
      status: current >= target ? "completed" : "active",
    });

    await Notification.create({
      user: req.user._id,
      title: "New Financial Goal",
      message: `Your goal "${goal.title}" has been created successfully.`,
      type: "goal",
    });

    if (goal.status === "completed") {
      await Notification.create({
        user: req.user._id,
        title: "Goal Completed!",
        message: `Congratulations! You have achieved "${goal.title}".`,
        type: "goal",
      });
    }

    res.status(201).json({
      success: true,
      message: "Financial goal created successfully.",
      goal,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({ success: true, goals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount, deadline } = req.body;

    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found.",
      });
    }

    const wasCompleted = goal.status === "completed";

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty.",
        });
      }
      goal.title = title.trim();
    }

    if (targetAmount !== undefined) {
      const amount = Number(targetAmount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Target amount must be greater than zero.",
        });
      }
      goal.targetAmount = amount;
    }

    if (currentAmount !== undefined) {
      const amount = Number(currentAmount);
      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
          success: false,
          message: "Current amount cannot be negative.",
        });
      }
      goal.currentAmount = amount;
    }

    if (deadline !== undefined) {
      const date = new Date(deadline);
      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid deadline.",
        });
      }
      goal.deadline = date;
    }

    if (goal.currentAmount > goal.targetAmount) {
      return res.status(400).json({
        success: false,
        message: "Current amount cannot exceed target amount.",
      });
    }

    goal.status =
      goal.currentAmount >= goal.targetAmount ? "completed" : "active";

    await goal.save();

    if (!wasCompleted && goal.status === "completed") {
      await Notification.create({
        user: req.user._id,
        title: "Goal Completed!",
        message: `Congratulations! You have achieved "${goal.title}".`,
        type: "goal",
      });
    }

    res.status(200).json({
      success: true,
      message: "Goal updated successfully.",
      goal,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const contributeToGoal = async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Contribution must be greater than zero.",
      });
    }

    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found.",
      });
    }

    if (goal.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active goals can receive contributions.",
      });
    }

    if (goal.currentAmount + amount > goal.targetAmount) {
      return res.status(400).json({
        success: false,
        message: "Contribution exceeds the remaining target amount.",
      });
    }

    goal.currentAmount += amount;

    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = "completed";
    }

    await goal.save();

    if (goal.status === "completed") {
      await Notification.create({
        user: req.user._id,
        title: "Goal Completed!",
        message: `Congratulations! You have achieved "${goal.title}".`,
        type: "goal",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contribution added successfully.",
      goal,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Goal deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addGoal,
  getGoals,
  updateGoal,
  contributeToGoal,
  deleteGoal,
};
