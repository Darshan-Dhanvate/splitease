const toPaise = (amount) => Math.round(Number(amount) * 100);
const toRupees = (paise) => Number((paise / 100).toFixed(2));

export const buildEqualSplits = (amount, memberIds) => {
  const totalPaise = toPaise(amount);
  const count = memberIds.length;
  const baseShare = Math.floor(totalPaise / count);
  let remainder = totalPaise % count;

  return memberIds.map((memberId) => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    return {
      memberId,
      share: toRupees(baseShare + extra),
    };
  });
};

export const calculateGroupBalances = (members, expenses, settlements) => {
  const ledger = new Map();

  for (const m of members) {
    ledger.set(m.id, {
      memberId: m.id,
      name: m.name,
      paidPaise: 0,
      sharePaise: 0,
      settledOutPaise: 0,
      settledInPaise: 0,
    });
  }

  for (const exp of expenses) {
    const payer = ledger.get(exp.paidBy);
    if (payer) {
      payer.paidPaise += toPaise(exp.amount);
    }
    for (const s of exp.splits || []) {
      const participant = ledger.get(s.memberId);
      if (participant) {
        participant.sharePaise += toPaise(s.share);
      }
    }
  }

  for (const st of settlements) {
    const from = ledger.get(st.fromMember);
    const to = ledger.get(st.toMember);
    const amtPaise = toPaise(st.amount);
    if (from) from.settledOutPaise += amtPaise;
    if (to) to.settledInPaise += amtPaise;
  }

  const balances = Array.from(ledger.values()).map((row) => {
    const netPaise =
      row.paidPaise - row.sharePaise + row.settledOutPaise - row.settledInPaise;
    return {
      memberId: row.memberId,
      name: row.name,
      paid: toRupees(row.paidPaise),
      share: toRupees(row.sharePaise),
      settledOut: toRupees(row.settledOutPaise),
      settledIn: toRupees(row.settledInPaise),
      net: toRupees(netPaise),
      netPaise,
    };
  });

  const debtors = balances
    .filter((b) => b.netPaise < 0)
    .map((b) => ({ ...b, remaining: -b.netPaise }))
    .sort((a, b) => b.remaining - a.remaining);

  const creditors = balances
    .filter((b) => b.netPaise > 0)
    .map((b) => ({ ...b, remaining: b.netPaise }))
    .sort((a, b) => b.remaining - a.remaining);

  const suggestedSettlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transferPaise = Math.min(debtor.remaining, creditor.remaining);

    if (transferPaise > 0) {
      suggestedSettlements.push({
        fromMember: debtor.memberId,
        fromName: debtor.name,
        toMember: creditor.memberId,
        toName: creditor.name,
        amount: toRupees(transferPaise),
      });
    }

    debtor.remaining -= transferPaise;
    creditor.remaining -= transferPaise;

    if (debtor.remaining === 0) i += 1;
    if (creditor.remaining === 0) j += 1;
  }

  const totalSpendPaise = expenses.reduce(
    (sum, e) => sum + toPaise(e.amount),
    0
  );

  return {
    totalSpend: toRupees(totalSpendPaise),
    expenseCount: expenses.length,
    balances: balances.map(({ netPaise, ...rest }) => rest),
    suggestedSettlements,
  };
};
