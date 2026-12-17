const mongoose = require("mongoose");
const Investment = require("../models/Investment");
const InvestmentTransaction = require("../models/InvestmentTransaction");

const addInvestment = async (req, res) => {
  try {
    const {
      name,
      type,
      investedAmount,
      currentValue,
      units,
      purchaseDate,
      platform,
      notes,
    } = req.body;

    if (
      !name?.trim() ||
      !type ||
      investedAmount === undefined ||
      currentValue === undefined ||
      !Number.isFinite(Number(investedAmount)) ||
      !Number.isFinite(Number(currentValue)) ||
      Number(investedAmount) < 0 ||
      Number(currentValue) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid name, type, invested amount and current value.",
      });
    }

    const investment = await Investment.create({
      user: req.user._id,
      name,
      type,
      investedAmount: Number(investedAmount),
      currentValue: Number(currentValue),
      units: Number(units || 0),
      purchaseDate: purchaseDate || Date.now(),
      platform: platform || "",
      notes: notes || "",
    });

    res.status(201).json({
      success: true,
      message: "Investment added successfully.",
      investment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getInvestments = async (req, res) => {
  try {
    const investments = await Investment.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    const totalInvested = investments.reduce(
      (sum, item) => sum + item.investedAmount, 0
    );

    const currentValue = investments.reduce(
      (sum, item) => sum + item.currentValue, 0
    );

    const profitLoss = currentValue - totalInvested;
    const returnPercentage =
      totalInvested > 0 ? (profitLoss / totalInvested) * 100 : 0;

    res.status(200).json({
      success: true,
      count: investments.length,
      summary: {
        totalInvested,
        currentValue,
        profitLoss,
        returnPercentage,
      },
      investments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateInvestment = async (req, res) => {
  try {
    const investment = await Investment.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: "Investment not found.",
      });
    }

    const allowedFields = [
      "name",
      "type",
      "investedAmount",
      "currentValue",
      "units",
      "purchaseDate",
      "platform",
      "notes",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (
          ["investedAmount", "currentValue", "units"].includes(field) &&
          (!Number.isFinite(Number(req.body[field])) ||
            Number(req.body[field]) < 0)
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a valid non-negative number.`,
          });
        }

        investment[field] = req.body[field];
      }
    }

    await investment.save();

    res.status(200).json({
      success: true,
      message: "Investment updated successfully.",
      investment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteInvestment = async (req, res) => {
  try {
    const investment = await Investment.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: "Investment not found.",
      });
    }

    await InvestmentTransaction.deleteMany({
      investment: investment._id,
      user: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: "Investment and its transactions deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addTransaction = async (req, res) => {
  try {
    const { investment, type, amount, units, transactionDate, notes } =
      req.body;

    if (
      !mongoose.isValidObjectId(investment) ||
      !["Buy", "Sell"].includes(type) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Select an investment, transaction type and valid amount.",
      });
    }

    const ownedInvestment = await Investment.findOne({
      _id: investment,
      user: req.user._id,
    });

    if (!ownedInvestment) {
      return res.status(404).json({
        success: false,
        message: "Investment not found.",
      });
    }

    const transaction = await InvestmentTransaction.create({
      user: req.user._id,
      investment,
      type,
      amount: Number(amount),
      units: Number(units || 0),
      transactionDate: transactionDate || Date.now(),
      notes: notes || "",
    });

    res.status(201).json({
      success: true,
      message: "Transaction recorded successfully.",
      transaction,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTransactions = async (req, res) => {
  try {
    const transactions = await InvestmentTransaction.find({
      user: req.user._id,
    })
      .populate("investment", "name type")
      .sort({ transactionDate: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addInvestment,
  getInvestments,
  updateInvestment,
  deleteInvestment,
  addTransaction,
  getTransactions,
};

