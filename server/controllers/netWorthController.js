const Asset = require("../models/Asset");
const Liability = require("../models/Liability");
const NetWorthSnapshot = require("../models/NetWorthSnapshot");

// Add liability
const addLiability = async (req, res) => {
  try {
    const {
      name,
      type,
      totalAmount,
      remainingAmount,
      dueDate,
      notes,
    } = req.body;

    if (
      !name ||
      !type ||
      totalAmount === undefined ||
      remainingAmount === undefined ||
      !Number.isFinite(Number(totalAmount)) ||
      !Number.isFinite(Number(remainingAmount)) ||
      Number(totalAmount) < 0 ||
      Number(remainingAmount) < 0 ||
      Number(remainingAmount) > Number(totalAmount)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid liability details.",
      });
    }

    const liability = await Liability.create({
      user: req.user._id,
      name,
      type,
      totalAmount: Number(totalAmount),
      remainingAmount: Number(remainingAmount),
      dueDate: dueDate || null,
      notes: notes || "",
    });

    res.status(201).json({
      success: true,
      message: "Liability added successfully.",
      liability,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get liabilities
const getLiabilities = async (req, res) => {
  try {
    const liabilities = await Liability.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    const totalLiabilities = liabilities.reduce(
      (total, item) => total + item.remainingAmount,
      0
    );

    res.status(200).json({
      success: true,
      count: liabilities.length,
      totalLiabilities,
      liabilities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update liability
const updateLiability = async (req, res) => {
  try {
    const liability = await Liability.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!liability) {
      return res.status(404).json({
        success: false,
        message: "Liability not found.",
      });
    }

    const { name, type, totalAmount, remainingAmount, dueDate, notes } =
      req.body;

    const nextTotal =
      totalAmount !== undefined
        ? Number(totalAmount)
        : liability.totalAmount;

    const nextRemaining =
      remainingAmount !== undefined
        ? Number(remainingAmount)
        : liability.remainingAmount;

    if (
      !Number.isFinite(nextTotal) ||
      !Number.isFinite(nextRemaining) ||
      nextTotal < 0 ||
      nextRemaining < 0 ||
      nextRemaining > nextTotal
    ) {
      return res.status(400).json({
        success: false,
        message: "Remaining amount must be between zero and total amount.",
      });
    }

    if (name !== undefined) liability.name = name;
    if (type !== undefined) liability.type = type;
    liability.totalAmount = nextTotal;
    liability.remainingAmount = nextRemaining;
    if (dueDate !== undefined) liability.dueDate = dueDate || null;
    if (notes !== undefined) liability.notes = notes;

    await liability.save();

    res.status(200).json({
      success: true,
      message: "Liability updated successfully.",
      liability,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete liability
const deleteLiability = async (req, res) => {
  try {
    const liability = await Liability.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!liability) {
      return res.status(404).json({
        success: false,
        message: "Liability not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Liability deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get net worth overview and history
const getNetWorthOverview = async (req, res) => {
  try {
    const userId = req.user._id;

    const [assets, liabilities, history] = await Promise.all([
      Asset.find({ user: userId }),
      Liability.find({ user: userId }),
      NetWorthSnapshot.find({ user: userId })
        .sort({ snapshotDate: -1 })
        .limit(12),
    ]);

    const totalAssets = assets.reduce(
      (total, item) => total + item.currentValue,
      0
    );

    const totalLiabilities = liabilities.reduce(
      (total, item) => total + item.remainingAmount,
      0
    );

    res.status(200).json({
      success: true,
      summary: {
        totalAssets,
        totalLiabilities,
        netWorth: totalAssets - totalLiabilities,
        assetCount: assets.length,
        liabilityCount: liabilities.length,
      },
      history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Save or update today's snapshot
const saveNetWorthSnapshot = async (req, res) => {
  try {
    const userId = req.user._id;

    const [assets, liabilities] = await Promise.all([
      Asset.find({ user: userId }),
      Liability.find({ user: userId }),
    ]);

    const totalAssets = assets.reduce(
      (total, item) => total + item.currentValue,
      0
    );

    const totalLiabilities = liabilities.reduce(
      (total, item) => total + item.remainingAmount,
      0
    );

    const netWorth = totalAssets - totalLiabilities;

    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const endOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    );

    const snapshot = await NetWorthSnapshot.findOneAndUpdate(
      {
        user: userId,
        snapshotDate: {
          $gte: startOfDay,
          $lt: endOfDay,
        },
      },
      {
        $set: {
          totalAssets,
          totalLiabilities,
          netWorth,
        },
        $setOnInsert: {
          user: userId,
          snapshotDate: now,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Today's net worth snapshot saved successfully.",
      snapshot,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addLiability,
  getLiabilities,
  updateLiability,
  deleteLiability,
  getNetWorthOverview,
  saveNetWorthSnapshot,
};