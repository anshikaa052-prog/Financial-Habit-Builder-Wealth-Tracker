
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const incomeRoutes = require("./routes/incomeRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const summaryRoutes = require("./routes/summaryRoutes");
const habitRoutes = require("./routes/habitRoutes");
const goalRoutes = require("./routes/goalRoutes");
const assetRoutes = require("./routes/assetRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is working successfully!",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected",
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Income Routes
app.use("/api/income", incomeRoutes);

// Expense Routes
app.use("/api/expense", expenseRoutes);

// Monthly Summary Routes
app.use("/api/summary", summaryRoutes);

// Habit Management Routes
app.use("/api/habits", habitRoutes);

// Financial Goals Routes
app.use("/api/goals", goalRoutes);

// Asset Management Routes
app.use("/api/assets", assetRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
