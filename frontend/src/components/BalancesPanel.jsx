const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function BalancesPanel({ summary, onQuickSettle, settlements, onUndoSettlement }) {
  const balances = summary?.balances || [];
  const suggestions = summary?.suggestedSettlements || [];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Net Balances</h2>
        <ul className="mt-3 divide-y divide-slate-100">
          {balances.map((b) => (
            <li key={b.memberId} className="flex items-center justify-between py-2 text-sm">
              <span className="font-medium text-slate-800">{b.name}</span>
              <span
                className={
                  b.net > 0
                    ? "font-semibold text-emerald-700"
                    : b.net < 0
                    ? "font-semibold text-rose-700"
                    : "text-slate-500"
                }
              >
                {b.net > 0 ? `+${formatINR(b.net)}` : formatINR(b.net)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Who Owes Whom</h2>
        {suggestions.length === 0 ? (
          <p className="mt-2 text-sm text-emerald-700">All balances are settled.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {suggestions.map((s, idx) => (
              <li
                key={`${s.fromMember}-${s.toMember}-${idx}`}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
              >
                <span className="text-slate-700">
                  <strong>{s.fromName}</strong> pays <strong>{s.toName}</strong>{" "}
                  <span className="font-semibold text-slate-900">{formatINR(s.amount)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onQuickSettle(s)}
                  className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Settle
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {settlements?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Recent Settlements</h2>
          <ul className="mt-2 divide-y divide-slate-100 text-xs">
            {settlements.slice(0, 5).map((st) => (
              <li key={st._id} className="flex items-center justify-between py-2">
                <span className="text-slate-600">
                  {st.fromMember} → {st.toMember} ({formatINR(st.amount)})
                </span>
                <button
                  type="button"
                  onClick={() => onUndoSettlement(st._id)}
                  className="text-rose-600 hover:underline"
                >
                  Undo
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
