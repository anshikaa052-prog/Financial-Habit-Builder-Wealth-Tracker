const User = require("../models/User");
const Income = require("../models/Income");
const Expense = require("../models/Expense");
const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");
const Goal = require("../models/Goal");
const Asset = require("../models/Asset");
const Liability = require("../models/Liability");
const NetWorthSnapshot = require("../models/NetWorthSnapshot");
const Investment = require("../models/Investment");
const InvestmentTransaction = require("../models/InvestmentTransaction");
const Feedback = require("../models/Feedback");
const Notification = require("../models/Notification");

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const formattedUsers = users.map((user) => ({
      ...user,
      status: user.status || "active",
    }));

    return res.status(200).json({
      success: true,
      users: formattedUsers,
      stats: {
        total: formattedUsers.length,
        active: formattedUsers.filter((user) => user.status === "active").length,
        blocked: formattedUsers.filter((user) => user.status === "blocked").length,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
    });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status.",
      });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status.",
      });
    }

    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts are protected.",
      });
    }

    user.status = status;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${status === "blocked" ? "blocked" : "unblocked"} successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update user status.",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts are protected.",
      });
    }

    const userId = user._id;

    await Promise.all([
      HabitLog.deleteMany({ user: userId }),
      InvestmentTransaction.deleteMany({ user: userId }),
      Income.deleteMany({ user: userId }),
      Expense.deleteMany({ user: userId }),
      Habit.deleteMany({ user: userId }),
      Goal.deleteMany({ user: userId }),
      Asset.deleteMany({ user: userId }),
      Liability.deleteMany({ user: userId }),
      NetWorthSnapshot.deleteMany({ user: userId }),
      Investment.deleteMany({ user: userId }),
      Feedback.deleteMany({ user: userId }),
      Notification.deleteMany({ user: userId }),
    ]);

    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      success: true,
      message: "User and associated records deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete user.",
    });
  }
};



// Get Admin User Analytics
const getUserAnalytics = async (req, res) => {
  try {
    const now = new Date();

    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const sevenDaysStart = new Date(todayStart);
    sevenDaysStart.setDate(sevenDaysStart.getDate() - 6);

    const thirtyDaysStart = new Date(todayStart);
    thirtyDaysStart.setDate(thirtyDaysStart.getDate() - 29);

    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
    );

    const [
      totalUsers,
      activeUsers,
      blockedUsers,
      adminUsers,
      newUsersToday,
      newUsersLast7Days,
      newUsersLast30Days,
      monthlyData,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(),

      User.countDocuments({
        $or: [
          { status: "active" },
          { status: { $exists: false } },
        ],
      }),

      User.countDocuments({ status: "blocked" }),

      User.countDocuments({ role: "admin" }),

      User.countDocuments({
        createdAt: { $gte: todayStart },
      }),

      User.countDocuments({
        createdAt: { $gte: sevenDaysStart },
      }),

      User.countDocuments({
        createdAt: { $gte: thirtyDaysStart },
      }),

      User.aggregate([
        {
          $match: {
            createdAt: { $gte: monthStart },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
              },
            },
            registrations: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      User.find()
        .select("name email role status createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Fill missing months with zero registrations
    const monthlyRegistrations = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)
      );

      const key = `${date.getUTCFullYear()}-${String(
        date.getUTCMonth() + 1
      ).padStart(2, "0")}`;

      const monthData = monthlyData.find(
        (item) => item._id === key
      );

      monthlyRegistrations.push({
        month: date.toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
        registrations: monthData
          ? monthData.registrations
          : 0,
      });
    }

    return res.status(200).json({
      success: true,
      analytics: {
        totalUsers,
        activeUsers,
        blockedUsers,
        adminUsers,
        newUsersToday,
        newUsersLast7Days,
        newUsersLast30Days,
        monthlyRegistrations,
        recentUsers,
      },
    });
  } catch (error) {
    console.error("User analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user analytics.",
    });
  }
};

module.exports = {
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getUserAnalytics,
};
