import crypto from "crypto";
import { Group } from "../models/group.js";
import { Expense } from "../models/expense.js";
import { Settlement } from "../models/settlement.js";
import { calculateGroupBalances } from "../services/balanceEngine.js";

const DEFAULT_MEMBERS = [
  { id: "m-darshan", name: "Darshan" },
  { id: "m-soham", name: "Soham" },
  { id: "m-rohan", name: "Rohan" },
];

export const getGroups = async (req, res, next) => {
  try {
    let groups = await Group.find().sort({ createdAt: 1 });

    if (groups.length === 0) {
      const seedGroup = await Group.create({
        name: "Flat 402",
        members: DEFAULT_MEMBERS,
      });
      groups = [seedGroup];
    }

    return res.status(200).json({ success: true, data: groups });
  } catch (err) {
    return next(err);
  }
};

export const createGroup = async (req, res, next) => {
  try {
    const { name, memberNames } = req.body;
    const cleanedNames = Array.isArray(memberNames)
      ? memberNames.map((n) => String(n).trim()).filter(Boolean)
      : [];

    if (cleanedNames.length < 2) {
      return res.status(400).json({
        success: false,
        error: "At least 2 member names are required",
      });
    }

    const members = cleanedNames.map((memberName) => ({
      id: `m-${crypto.randomUUID().slice(0, 8)}`,
      name: memberName,
    }));

    const group = await Group.create({ name, members });
    return res.status(201).json({ success: true, data: group });
  } catch (err) {
    return next(err);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    if (!name) {
      return res.status(400).json({ success: false, error: "Member name is required" });
    }

    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, error: "Group not found" });
    }

    const duplicate = group.members.some(
      (m) => m.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({
        success: false,
        error: "Member already exists in this group",
      });
    }

    group.members.push({
      id: `m-${crypto.randomUUID().slice(0, 8)}`,
      name,
    });
    await group.save();

    return res.status(201).json({ success: true, data: group });
  } catch (err) {
    return next(err);
  }
};

export const getGroupSummary = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, error: "Group not found" });
    }

    const [expenses, settlements] = await Promise.all([
      Expense.find({ groupId: group._id }),
      Settlement.find({ groupId: group._id }),
    ]);

    const summary = calculateGroupBalances(group.members, expenses, settlements);
    return res.status(200).json({
      success: true,
      data: {
        group,
        ...summary,
      },
    });
  } catch (err) {
    return next(err);
  }
};
