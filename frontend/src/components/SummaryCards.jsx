const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function SummaryCards({ summary, memberCount }) {
  const cards = [
    { label: "Total Spend", value: formatINR(summary?.totalSpend) },
    { label: "Expenses", value: summary?.expenseCount ?? 0 },
    {
      label: "Pending Transfers",
      value: summary?.suggestedSettlements?.length ?? 0,
    },
    { label: "Members", value: memberCount ?? 0 },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <p className="text-xs font-medium text-slate-500">{card.label}</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{card.value}</p>
        </div>
      ))}
    </section>
  );
}
