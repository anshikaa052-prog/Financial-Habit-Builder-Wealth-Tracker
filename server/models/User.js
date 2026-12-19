const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    status: {
      type: String,
      enum: ["active", "blocked"],
      default: "active",
    },

    age: {
      type: Number,
      min: 16,
      max: 100,
      default: null,
    },

    occupation: {
      type: String,
      trim: true,
      default: "",
    },

    monthlyIncome: {
      type: Number,
      min: 0,
      default: 0,
    },

    monthlySavingsTarget: {
      type: Number,
      min: 0,
      default: 0,
    },

    financialGoal: {
      type: String,
      enum: [
        "save-money",
        "build-emergency-fund",
        "pay-off-debt",
        "invest",
        "build-wealth",
        "other",
        "",
      ],
      default: "",
    },

    riskTolerance: {
      type: String,
      enum: ["low", "medium", "high", ""],
      default: "",
    },

    currency: {
      type: String,
      default: "INR",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);