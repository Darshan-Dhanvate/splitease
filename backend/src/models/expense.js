import mongoose from "mongoose";

const splitSchema = new mongoose.Schema(
  {
    memberId: { type: String, required: true, trim: true },
    share: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Expense title is required"],
      trim: true,
      maxlength: 120,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    category: {
      type: String,
      enum: ["Food", "Rent", "Travel", "Utilities", "Groceries", "Other"],
      default: "Other",
    },
    paidBy: {
      type: String,
      required: [true, "paidBy memberId is required"],
      trim: true,
    },
    splitType: {
      type: String,
      enum: ["EQUAL", "CUSTOM"],
      default: "EQUAL",
    },
    splits: {
      type: [splitSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: "At least one split entry is required",
      },
    },
    date: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
  },
  { timestamps: true }
);

export const Expense = mongoose.model("Expense", expenseSchema);
