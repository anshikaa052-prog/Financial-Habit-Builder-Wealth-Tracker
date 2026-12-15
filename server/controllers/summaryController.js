
const Income = require("../models/Income");
const Expense = require("../models/Expense");

// @desc Get current month's financial summary
// @route GET /api/summary/monthly
// @access Private

const getMonthlySummary = async (req, res) => {
  try {
    const now = new Date();

    const startDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );

    const endDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
    );

    const dateFilter = {
      user: req.user._id,
      date: {
        $gte: startDate,
        $lt: endDate,
      },
    };

    const [incomeRecords, expenseRecords, categoryBreakdown] =
      await Promise.all([
        Income.find(dateFilter),
        Expense.find(dateFilter),
        Expense.aggregate([
          { $match: dateFilter },
          {
            $group: {
              _id: "$category",
              total: { $sum: "$amount" },
            },
          },
          { $sort: { total: -1 } },
        ]),
      ]);

    const totalIncome = incomeRecords.reduce(
      (total, item) => total + item.amount,
      0
    );

    const totalExpenses = expenseRecords.reduce(
      (total, item) => total + item.amount,
      0
    );

    const netSavings = totalIncome - totalExpenses;

    const savingsRate =
      totalIncome > 0
        ? Number(((netSavings / totalIncome) * 100).toFixed(2))
        : 0;

    res.status(200).json({
      success: true,
      month: startDate.toLocaleString("en-IN", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
      summary: {
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        incomeCount: incomeRecords.length,
        expenseCount: expenseRecords.length,
      },
      categoryBreakdown: categoryBreakdown.map((item) => ({
        category: item._id,
        total: item.total,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { getMonthlySummary };
