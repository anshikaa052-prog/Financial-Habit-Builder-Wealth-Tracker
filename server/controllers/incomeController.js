
const Income = require("../models/Income");

// @desc    Add new income
// @route   POST /api/income
// @access  Private
const addIncome = async (req, res) => {
  try {
    const { source, amount, date, description } = req.body;

    if (!source || amount === undefined || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Source and a valid amount are required.",
      });
    }

    const income = await Income.create({
      user: req.user._id,
      source,
      amount: Number(amount),
      date: date || Date.now(),
      description: description || "",
    });

    res.status(201).json({
      success: true,
      message: "Income added successfully.",
      income,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all incomes
// @route   GET /api/income
// @access  Private
const getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find({ user: req.user._id })
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: incomes.length,
      incomes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


const updateIncome = async (req, res) => {
  try {
    const { source, amount, date, description } = req.body;

    const income = await Income.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: "Income record not found.",
      });
    }

    if (source !== undefined) income.source = source;
    if (amount !== undefined) income.amount = amount;
    if (date !== undefined) income.date = date;
    if (description !== undefined) income.description = description;

    await income.save();

    res.status(200).json({
      success: true,
      message: "Income updated successfully.",
      income,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: "Income record not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Income deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addIncome,
  getIncomes,
  updateIncome,
  deleteIncome,
};