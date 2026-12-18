
const Income = require("../models/Income");
const Expense = require("../models/Expense");
const Investment = require("../models/Investment");

// Validate and prepare date range
const getDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) {
    throw new Error("Start date and end date are required.");
  }

  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(startDate) || !datePattern.test(endDate)) {
    throw new Error("Please provide dates in YYYY-MM-DD format.");
  }

  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start.toISOString().slice(0, 10) !== startDate ||
    end.toISOString().slice(0, 10) !== endDate
  ) {
    throw new Error("Invalid date range.");
  }

  if (start > end) {
    throw new Error("Start date cannot be after end date.");
  }

  // Include the complete end date
  end.setUTCDate(end.getUTCDate() + 1);

  return { start, end };
};

// Get financial report
const getFinancialReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { start, end } = getDateRange(startDate, endDate);

    const dateFilter = {
      user: req.user._id,
      date: { $gte: start, $lt: end },
    };

    const investmentFilter = {
      user: req.user._id,
      purchaseDate: { $gte: start, $lt: end },
    };

    const [incomes, expenses, investments] = await Promise.all([
      Income.find(dateFilter).sort({ date: -1 }),
      Expense.find(dateFilter).sort({ date: -1 }),
      Investment.find(investmentFilter).sort({ purchaseDate: -1 }),
    ]);

    const totalIncome = incomes.reduce(
      (total, item) => total + item.amount,
      0
    );

    const totalExpenses = expenses.reduce(
      (total, item) => total + item.amount,
      0
    );

    const netSavings = totalIncome - totalExpenses;

    const savingsRate =
      totalIncome > 0
        ? Number(((netSavings / totalIncome) * 100).toFixed(2))
        : 0;

    const totalInvested = investments.reduce(
      (total, item) => total + item.investedAmount,
      0
    );

    const currentInvestmentValue = investments.reduce(
      (total, item) => total + item.currentValue,
      0
    );

    const investmentProfitLoss =
      currentInvestmentValue - totalInvested;

    const categoryBreakdown = expenses.reduce((result, item) => {
      const existing = result.find(
        (entry) => entry.category === item.category
      );

      if (existing) {
        existing.total += item.amount;
      } else {
        result.push({
          category: item.category,
          total: item.amount,
        });
      }

      return result;
    }, []);

    res.status(200).json({
      success: true,
      period: { startDate, endDate },
      summary: {
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        incomeCount: incomes.length,
        expenseCount: expenses.length,
      },
      categoryBreakdown,
      investmentSummary: {
        totalInvested,
        currentValue: currentInvestmentValue,
        profitLoss: investmentProfitLoss,
        investmentCount: investments.length,
      },
      incomes,
      expenses,
      investments,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Export financial report as CSV
const exportFinancialReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { start, end } = getDateRange(startDate, endDate);

    const dateFilter = {
      user: req.user._id,
      date: { $gte: start, $lt: end },
    };

    const investmentFilter = {
      user: req.user._id,
      purchaseDate: { $gte: start, $lt: end },
    };

    const [incomes, expenses, investments] = await Promise.all([
      Income.find(dateFilter).sort({ date: -1 }),
      Expense.find(dateFilter).sort({ date: -1 }),
      Investment.find(investmentFilter).sort({ purchaseDate: -1 }),
    ]);

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [
      ["Type", "Date", "Name / Description", "Category", "Amount", "Current Value", "Profit / Loss"],
    ];

    incomes.forEach((item) => {
      rows.push([
        "Income",
        item.date.toISOString().slice(0, 10),
        item.source,
        "Income",
        item.amount,
        "",
        "",
      ]);
    });

    expenses.forEach((item) => {
      rows.push([
        "Expense",
        item.date.toISOString().slice(0, 10),
        item.title,
        item.category,
        item.amount,
        "",
        "",
      ]);
    });

    investments.forEach((item) => {
      rows.push([
        "Investment",
        item.purchaseDate.toISOString().slice(0, 10),
        item.name,
        item.type,
        item.investedAmount,
        item.currentValue,
        item.currentValue - item.investedAmount,
      ]);
    });

    const csvContent = rows
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="financial-report-${startDate}-to-${endDate}.csv"`
    );

    res.status(200).send("\uFEFF" + csvContent);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getFinancialReport,
  exportFinancialReport,
};
