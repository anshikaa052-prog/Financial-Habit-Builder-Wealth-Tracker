const mongoose = require("mongoose");

const liabilitySchema = new mongoose.Schema(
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
        "Loan",
        "Credit Card",
        "Mortgage",
        "Personal Loan",
        "Education Loan",
        "Other",
      ],
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    remainingAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);


liabilitySchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model("Liability", liabilitySchema);