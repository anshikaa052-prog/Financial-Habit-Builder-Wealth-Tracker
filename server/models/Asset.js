
const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema(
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
        "Cash",
        "Bank",
        "Stocks",
        "Mutual Funds",
        "Gold",
        "Property",
        "Other",
      ],
      required: true,
    },

    purchaseValue: {
      type: Number,
      default: 0,
      min: 0,
    },

    currentValue: {
      type: Number,
      required: true,
      min: 0,
    },

    purchaseDate: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);


assetSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model("Asset", assetSchema);
