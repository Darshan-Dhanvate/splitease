import { Group } from "../models/group.js";
import { Settlement } from "../models/settlement.js";

export const listSettlements = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.groupId) filter.groupId = req.query.groupId;

    const settlements = await Settlement.find(filter).sort({ settledAt: -1, createdAt: -1 });
    return res.status(200).json({ success: true, data: settlements });
  } catch (err) {
    return next(err);
  }
};

export const createSettlement = async (req, res, next) => {
  try {
    const { groupId, fromMember, toMember, amount, note } = req.body;

    if (!fromMember || !toMember || fromMember === toMember) {
      return res.status(400).json({
        success: false,
        error: "fromMember and toMember must be two different members",
      });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, error: "Group not found" });
    }

    const memberIds = new Set(group.members.map((m) => m.id));
    if (!memberIds.has(fromMember) || !memberIds.has(toMember)) {
      return res.status(400).json({ success: false, error: "Invalid group member in settlement" });
    }

    const settlement = await Settlement.create({
      groupId,
      fromMember,
      toMember,
      amount,
      note: note || "",
    });

    return res.status(201).json({ success: true, data: settlement });
  } catch (err) {
    return next(err);
  }
};

export const deleteSettlement = async (req, res, next) => {
  try {
    const deleted = await Settlement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Settlement not found" });
    }
    return res.status(200).json({ success: true, data: { id: deleted._id } });
  } catch (err) {
    return next(err);
  }
};
