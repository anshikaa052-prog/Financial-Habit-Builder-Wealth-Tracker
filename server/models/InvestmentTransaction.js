const mongoose = require("mongoose");

const investmentTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    investment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Investment",
      required: true,
    },
    type: {
      type: String,
      enum: ["Buy", "Sell"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    units: {
      type: Number,
      default: 0,
      min: 0,
    },
    transactionDate: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "InvestmentTransaction",
  investmentTransactionSchema
);
