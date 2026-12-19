import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
  },
  { _id: false }
);

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Group name is required"],
      trim: true,
      maxlength: 80,
    },
    members: {
      type: [memberSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2,
        message: "A group must have at least 2 members",
      },
    },
  },
  { timestamps: true }
);

export const Group = mongoose.model("Group", groupSchema);
