import { useEffect, useState } from "react";

const CATEGORIES = ["Food", "Rent", "Travel", "Utilities", "Groceries", "Other"];

export default function ExpenseModalForm({
  isOpen,
  onClose,
  members,
  initialExpense,
  onSubmit,
  submitting,
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState("EQUAL");
  const [participantIds, setParticipantIds] = useState([]);
  const [customShares, setCustomShares] = useState({});
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");

    if (initialExpense) {
      setTitle(initialExpense.title || "");
      setAmount(String(initialExpense.amount ?? ""));
      setCategory(initialExpense.category || "Food");
      setPaidBy(initialExpense.paidBy || members[0]?.id || "");
      setSplitType(initialExpense.splitType || "EQUAL");
      setNote(initialExpense.note || "");

      const ids = (initialExpense.splits || []).map((s) => s.memberId);
      setParticipantIds(ids.length ? ids : members.map((m) => m.id));

      const shareMap = {};
      for (const m of members) {
        const found = (initialExpense.splits || []).find((s) => s.memberId === m.id);
        shareMap[m.id] = found ? String(found.share) : "0";
      }
      setCustomShares(shareMap);
    } else {
      const allIds = members.map((m) => m.id);
      setTitle("");
      setAmount("");
      setCategory("Food");
      setPaidBy(allIds[0] || "");
      setSplitType("EQUAL");
      setParticipantIds(allIds);
      setNote("");

      const shareMap = {};
      for (const m of members) shareMap[m.id] = "0";
      setCustomShares(shareMap);
    }
  }, [isOpen, initialExpense, members]);

  if (!isOpen) return null;

  const toggleParticipant = (id) => {
    setParticipantIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const numericAmount = Number(amount);
  const customSumPaise = members.reduce(
    (sum, m) => sum + Math.round((Number(customShares[m.id]) || 0) * 100),
    0
  );
  const targetPaise = Math.round((Number.isFinite(numericAmount) ? numericAmount : 0) * 100);
  const customMismatch = splitType === "CUSTOM" && customSumPaise !== targetPaise;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) return setError("Title is required");
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return setError("Amount must be greater than 0");
    }
    if (splitType === "EQUAL" && participantIds.length === 0) {
      return setError("Select at least one member for equal split");
    }
    if (customMismatch) {
      return setError(
        `Custom shares (₹${(customSumPaise / 100).toFixed(2)}) must equal ₹${numericAmount.toFixed(2)}`
      );
    }

    const payload = {
      title: title.trim(),
      amount: numericAmount,
      category,
      paidBy,
      splitType,
      note: note.trim(),
      ...(splitType === "EQUAL"
        ? { participantIds }
        : {
            splits: members.map((m) => ({
              memberId: m.id,
              share: Number(customShares[m.id]) || 0,
            })),
          }),
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save expense");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {initialExpense ? "Edit Expense" : "Add Expense"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-500 hover:text-slate-800"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Dinner at FC Road"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Amount (INR)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="900"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Paid By</label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Split Type</label>
              <select
                value={splitType}
                onChange={(e) => setSplitType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="EQUAL">EQUAL</option>
                <option value="CUSTOM">CUSTOM</option>
              </select>
            </div>
          </div>

          {splitType === "EQUAL" ? (
            <div>
              <p className="text-xs font-medium text-slate-700">Split Between</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {members.map((m) => {
                  const checked = participantIds.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${
                        checked
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleParticipant(m.id)}
                        className="hidden"
                      />
                      {m.name}
                    </label>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2 rounded-xl bg-slate-50 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Custom Shares</span>
                <span className={customMismatch ? "text-rose-600 font-semibold" : "text-emerald-700"}>
                  Sum: ₹{(customSumPaise / 100).toFixed(2)} / ₹
                  {(targetPaise / 100).toFixed(2)}
                </span>
              </div>
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-700">{m.name}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={customShares[m.id] ?? "0"}
                    onChange={(e) =>
                      setCustomShares((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">Note (optional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Receipt / context"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
