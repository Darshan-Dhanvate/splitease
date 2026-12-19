import mongoose from "mongoose";

const settlementSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
    },
    fromMember: {
      type: String,
      required: true,
      trim: true,
    },
    toMember: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Settlement amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    note: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    settledAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const Settlement = mongoose.model("Settlement", settlementSchema);
