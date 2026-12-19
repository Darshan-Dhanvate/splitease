import { useCallback, useEffect, useState } from "react";
import {
  expenseApi,
  getErrorMessage,
  groupApi,
  settlementApi,
} from "./api/client";
import SummaryCards from "./components/SummaryCards";
import BalancesPanel from "./components/BalancesPanel";
import ExpenseTable from "./components/ExpenseTable";
import ExpenseModalForm from "./components/ExpenseModalForm";
import SettlementModal from "./components/SettlementModal";
import MemberManager from "./components/MemberManager";

export default function App() {
  const [groups, setGroups] = useState([]);
  const [activeGroupId, setActiveGroupId] = useState("");
  const [summary, setSummary] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [filters, setFilters] = useState({ q: "", category: "ALL", paidBy: "ALL" });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bannerError, setBannerError] = useState("");

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [settlementModalOpen, setSettlementModalOpen] = useState(false);
  const [settlementPreset, setSettlementPreset] = useState(null);

  const activeGroup = groups.find((g) => g._id === activeGroupId) || groups[0] || null;
  const members = activeGroup?.members || [];

  const loadGroups = useCallback(async () => {
    try {
      const data = await groupApi.list();
      setGroups(data);
      if (data.length > 0 && !activeGroupId) {
        setActiveGroupId(data[0]._id);
      }
    } catch (err) {
      setBannerError(getErrorMessage(err));
    }
  }, [activeGroupId]);

  const loadGroupWorkspace = useCallback(async (groupId, currentFilters) => {
    if (!groupId) return;
    setLoading(true);
    setBannerError("");
    try {
      const [sumData, expData, setData] = await Promise.all([
        groupApi.summary(groupId),
        expenseApi.list({
          groupId,
          category: currentFilters.category,
          paidBy: currentFilters.paidBy,
          q: currentFilters.q,
        }),
        settlementApi.list(groupId),
      ]);
      setSummary(sumData);
      setExpenses(expData);
      setSettlements(setData);
    } catch (err) {
      setBannerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    if (activeGroupId) {
      loadGroupWorkspace(activeGroupId, filters);
    }
  }, [activeGroupId, filters, loadGroupWorkspace]);

  const handleSaveExpense = async (payload) => {
    setSubmitting(true);
    try {
      if (editingExpense) {
        await expenseApi.update(editingExpense._id, payload);
      } else {
        await expenseApi.create({ ...payload, groupId: activeGroupId });
      }
      setEditingExpense(null);
      await loadGroupWorkspace(activeGroupId, filters);
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await expenseApi.remove(id);
      await loadGroupWorkspace(activeGroupId, filters);
    } catch (err) {
      setBannerError(getErrorMessage(err));
    }
  };

  const handleSaveSettlement = async (payload) => {
    setSubmitting(true);
    try {
      await settlementApi.create({ ...payload, groupId: activeGroupId });
      await loadGroupWorkspace(activeGroupId, filters);
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUndoSettlement = async (id) => {
    try {
      await settlementApi.remove(id);
      await loadGroupWorkspace(activeGroupId, filters);
    } catch (err) {
      setBannerError(getErrorMessage(err));
    }
  };

  const handleAddMember = async (name) => {
    try {
      const updated = await groupApi.addMember(activeGroupId, name);
      setGroups((prev) => prev.map((g) => (g._id === updated._id ? updated : g)));
      await loadGroupWorkspace(activeGroupId, filters);
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">SplitEase</h1>
            <p className="text-xs text-slate-500">Shared Expense & Balance Tracker</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeGroupId}
              onChange={(e) => setActiveGroupId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {groups.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setSettlementPreset(null);
                setSettlementModalOpen(true);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Settle Up
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingExpense(null);
                setExpenseModalOpen(true);
              }}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              + Add Expense
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        {bannerError && (
          <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span>{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError("")}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <SummaryCards summary={summary} memberCount={members.length} />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ExpenseTable
              expenses={expenses}
              members={members}
              filters={filters}
              onFilterChange={setFilters}
              onEdit={(exp) => {
                setEditingExpense(exp);
                setExpenseModalOpen(true);
              }}
              onDelete={handleDeleteExpense}
              loading={loading}
            />
          </div>

          <div className="space-y-4">
            <BalancesPanel
              summary={summary}
              settlements={settlements}
              onQuickSettle={(preset) => {
                setSettlementPreset(preset);
                setSettlementModalOpen(true);
              }}
              onUndoSettlement={handleUndoSettlement}
            />
            <MemberManager members={members} onAddMember={handleAddMember} />
          </div>
        </div>
      </main>

      <ExpenseModalForm
        isOpen={expenseModalOpen}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        members={members}
        initialExpense={editingExpense}
        onSubmit={handleSaveExpense}
        submitting={submitting}
      />

      <SettlementModal
        isOpen={settlementModalOpen}
        onClose={() => {
          setSettlementModalOpen(false);
          setSettlementPreset(null);
        }}
        members={members}
        preset={settlementPreset}
        onSubmit={handleSaveSettlement}
        submitting={submitting}
      />
    </div>
  );
}
