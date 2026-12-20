const mongoose = require("mongoose");

const investmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        "Stocks",
        "Mutual Funds",
        "ETF",
        "Gold",
        "Fixed Deposit",
        "Bonds",
        "Crypto",
        "Other",
      ],
      required: true,
    },
    investedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currentValue: {
      type: Number,
      required: true,
      min: 0,
    },
    units: {
      type: Number,
      default: 0,
      min: 0,
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    platform: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);


investmentSchema.index({ user: 1, purchaseDate: -1 });
module.exports = mongoose.model("Investment", investmentSchema);
