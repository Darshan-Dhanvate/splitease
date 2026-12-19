import { Group } from "../models/group.js";
import { Expense } from "../models/expense.js";
import { buildEqualSplits } from "../services/balanceEngine.js";

const resolveAndValidateSplits = (amount, splitType, splits, participantIds, groupMemberIds) => {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return { error: "Amount must be a positive number" };
  }

  if (splitType === "CUSTOM") {
    if (!Array.isArray(splits) || splits.length === 0) {
      return { error: "Custom splits are required" };
    }

    let sumPaise = 0;
    const normalized = [];

    for (const entry of splits) {
      if (!groupMemberIds.has(entry.memberId)) {
        return { error: `Unknown member in split: ${entry.memberId}` };
      }
      const share = Number(entry.share);
      if (!Number.isFinite(share) || share < 0) {
        return { error: "Split share cannot be negative" };
      }
      const sharePaise = Math.round(share * 100);
      sumPaise += sharePaise;
      normalized.push({ memberId: entry.memberId, share: sharePaise / 100 });
    }

    const expectedPaise = Math.round(numericAmount * 100);
    if (sumPaise !== expectedPaise) {
      return { error: "Custom split shares must equal the total amount" };
    }

    return { splits: normalized };
  }

  const ids = Array.isArray(participantIds) && participantIds.length > 0
    ? participantIds
    : Array.from(groupMemberIds);

  const uniqueIds = [...new Set(ids)];
  const invalidId = uniqueIds.find((id) => !groupMemberIds.has(id));
  if (invalidId) {
    return { error: `Unknown participant: ${invalidId}` };
  }

  return { splits: buildEqualSplits(numericAmount, uniqueIds) };
};

export const listExpenses = async (req, res, next) => {
  try {
    const { groupId, category, paidBy, q } = req.query;
    const filter = {};

    if (groupId) filter.groupId = groupId;
    if (category && category !== "ALL") filter.category = category;
    if (paidBy && paidBy !== "ALL") filter.paidBy = paidBy;
    if (q && String(q).trim()) {
      filter.title = { $regex: String(q).trim(), $options: "i" };
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, data: expenses });
  } catch (err) {
    return next(err);
  }
};

export const createExpense = async (req, res, next) => {
  try {
    const { groupId, title, amount, category, paidBy, splitType = "EQUAL", splits, participantIds, date, note } = req.body;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, error: "Group not found" });
    }

    const memberIds = new Set(group.members.map((m) => m.id));
    if (!memberIds.has(paidBy)) {
      return res.status(400).json({ success: false, error: "paidBy must be a valid group member" });
    }

    const check = resolveAndValidateSplits(amount, splitType, splits, participantIds, memberIds);
    if (check.error) {
      return res.status(400).json({ success: false, error: check.error });
    }

    const expense = await Expense.create({
      groupId,
      title,
      amount,
      category,
      paidBy,
      splitType,
      splits: check.splits,
      date: date || Date.now(),
      note: note || "",
    });

    return res.status(201).json({ success: true, data: expense });
  } catch (err) {
    return next(err);
  }
};

export const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, error: "Expense not found" });
    }

    const group = await Group.findById(expense.groupId);
    const memberIds = new Set(group.members.map((m) => m.id));

    const nextAmount = req.body.amount ?? expense.amount;
    const nextPaidBy = req.body.paidBy ?? expense.paidBy;
    const nextSplitType = req.body.splitType ?? expense.splitType;

    if (!memberIds.has(nextPaidBy)) {
      return res.status(400).json({ success: false, error: "paidBy must be a valid group member" });
    }

    const check = resolveAndValidateSplits(
      nextAmount,
      nextSplitType,
      req.body.splits ?? expense.splits,
      req.body.participantIds,
      memberIds
    );
    if (check.error) {
      return res.status(400).json({ success: false, error: check.error });
    }

    expense.title = req.body.title ?? expense.title;
    expense.amount = nextAmount;
    expense.category = req.body.category ?? expense.category;
    expense.paidBy = nextPaidBy;
    expense.splitType = nextSplitType;
    expense.splits = check.splits;
    if (req.body.date) expense.date = req.body.date;
    if (req.body.note !== undefined) expense.note = req.body.note;

    await expense.save();
    return res.status(200).json({ success: true, data: expense });
  } catch (err) {
    return next(err);
  }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Expense not found" });
    }
    return res.status(200).json({ success: true, data: { id: deleted._id } });
  } catch (err) {
    return next(err);
  }
};
