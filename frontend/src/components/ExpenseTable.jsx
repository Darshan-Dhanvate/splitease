const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const CATEGORIES = ["ALL", "Food", "Rent", "Travel", "Utilities", "Groceries", "Other"];

export default function ExpenseTable({
  expenses,
  members,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  loading,
}) {
  const memberMap = new Map(members.map((m) => [m.id, m.name]));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Expenses</h2>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={filters.q}
            onChange={(e) => onFilterChange({ ...filters, q: e.target.value })}
            placeholder="Search title..."
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <select
            value={filters.category}
            onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? "All Categories" : c}
              </option>
            ))}
          </select>
          <select
            value={filters.paidBy}
            onChange={(e) => onFilterChange({ ...filters, paidBy: e.target.value })}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">All Payers</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading expenses...</p>
      ) : expenses.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No matching expenses yet. Click "+ Add Expense" to log one.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="pb-2">Title</th>
                <th className="pb-2">Category</th>
                <th className="pb-2">Paid By</th>
                <th className="pb-2">Split</th>
                <th className="pb-2 text-right">Amount</th>
                <th className="pb-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <tr key={exp._id}>
                  <td className="py-2.5">
                    <p className="font-medium text-slate-900">{exp.title}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(exp.date).toLocaleDateString("en-IN")}
                      {exp.note ? ` · ${exp.note}` : ""}
                    </p>
                  </td>
                  <td className="py-2.5">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-700">
                    {memberMap.get(exp.paidBy) || exp.paidBy}
                  </td>
                  <td className="py-2.5 text-xs text-slate-500">{exp.splitType}</td>
                  <td className="py-2.5 text-right font-semibold text-slate-900">
                    {formatINR(exp.amount)}
                  </td>
                  <td className="py-2.5 text-right text-xs">
                    <button
                      type="button"
                      onClick={() => onEdit(exp)}
                      className="mr-2 text-slate-700 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(exp._id)}
                      className="text-rose-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
