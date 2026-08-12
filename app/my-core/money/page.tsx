"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Trash2,
  Wallet,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import {
  queryDocuments,
  createDocument,
  deleteDocument,
  logActivity,
} from "@/lib/my-core/services/firestore";
import type { Transaction, TransactionType, TransactionCategory, TransactionScope } from "@/lib/my-core/types";
import { cn } from "@/lib/utils";

const CATEGORIES: TransactionCategory[] = [
  "Food", "Travel", "Shopping", "Education", "Bills", "Subscriptions",
  "Business", "Personal", "Investment", "Other",
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function MoneyPage() {
  const { user } = useMyCoreAuth();
  const searchParams = useSearchParams();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(!!searchParams.get("new"));
  const [newType, setNewType] = useState<TransactionType>(
    searchParams.get("new") === "income" ? "income" : "expense"
  );
  const [newAmount, setNewAmount] = useState("");
  const [newCategory, setNewCategory] = useState<TransactionCategory>("Other");
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newScope, setNewScope] = useState<TransactionScope>("personal");
  const [newNotes, setNewNotes] = useState("");
  const [newPending, setNewPending] = useState(false);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const loadTransactions = useCallback(async () => {
    if (!user) return;
    try {
      const monthStart = `${month}-01`;
      const monthEnd = new Date(new Date(month + "-01").getFullYear(), new Date(month + "-01").getMonth() + 1, 0)
        .toISOString()
        .split("T")[0];
      const data = await queryDocuments<Transaction>(user.uid, "transactions", {
        where: [
          { field: "date", op: ">=", value: monthStart },
          { field: "date", op: "<=", value: monthEnd },
        ],
        orderBy: { field: "date", direction: "desc" },
        limit: 200,
      });
      setTransactions(data);
    } catch (error) {
      console.error("Load transactions error:", error);
    } finally {
      setLoading(false);
    }
  }, [user, month]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleCreate = async () => {
    if (!user || !newAmount) return;
    const amount = parseFloat(newAmount);
    if (isNaN(amount) || amount <= 0) return;

    try {
      await createDocument<Transaction>(user.uid, "transactions", {
        type: newType,
        amount: Math.round(amount * 100), // store in paise
        category: newCategory,
        date: newDate,
        scope: newScope,
        notes: newNotes || undefined,
        pending: newPending,
        recurring: false,
      });
      await logActivity(
        user.uid,
        "transaction_created",
        `${newType}: ${amount} ${newCategory}`,
        "Transaction"
      );
      setNewAmount("");
      setNewNotes("");
      setNewPending(false);
      setShowNew(false);
      loadTransactions();
    } catch (error) {
      console.error("Create transaction error:", error);
    }
  };

  const handleDelete = async (tx: Transaction) => {
    if (!user) return;
    if (!confirm("Delete this transaction?")) return;
    try {
      await deleteDocument(user.uid, "transactions", tx.id);
      loadTransactions();
    } catch (error) {
      console.error("Delete transaction error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
      </div>
    );
  }

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount / 100, 0);
  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount / 100, 0);
  const savings = income - expenses;
  const pendingCount = transactions.filter((t) => t.pending).length;

  // Category breakdown
  const categoryTotals = new Map<string, number>();
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const current = categoryTotals.get(t.category) || 0;
      categoryTotals.set(t.category, current + t.amount / 100);
    });
  const sortedCategories = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-zinc-100">Money</h1>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 outline-none"
          />
          <button
            onClick={() => {
              setNewType("expense");
              setShowNew(true);
            }}
            className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            <ArrowDownRight className="h-3.5 w-3.5" />
            Expense
          </button>
          <button
            onClick={() => {
              setNewType("income");
              setShowNew(true);
            }}
            className="flex items-center gap-1.5 rounded-md bg-emerald-900/50 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-900/70"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
            Income
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Income</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-emerald-400">{formatCurrency(income)}</div>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Expenses</span>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-red-400">{formatCurrency(expenses)}</div>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Savings</span>
            <PiggyBank className="h-4 w-4 text-zinc-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">{formatCurrency(savings)}</div>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Pending</span>
            <Wallet className="h-4 w-4 text-yellow-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-yellow-400">{pendingCount}</div>
        </div>
      </div>

      {/* New Transaction Form */}
      {showNew && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => setNewType("expense")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium",
                  newType === "expense"
                    ? "bg-red-500/20 text-red-300"
                    : "bg-zinc-800 text-zinc-500"
                )}
              >
                Expense
              </button>
              <button
                onClick={() => setNewType("income")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium",
                  newType === "income"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-zinc-800 text-zinc-500"
                )}
              >
                Income
              </button>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="number"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                placeholder="Amount"
                className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700 sm:w-32"
                autoFocus
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as TransactionCategory)}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
              />
              <select
                value={newScope}
                onChange={(e) => setNewScope(e.target.value as TransactionScope)}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
              >
                <option value="personal">Personal</option>
                <option value="business">Business</option>
              </select>
              <input
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Notes"
                className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
              />
              <label className="flex items-center gap-2 text-xs text-zinc-400">
                <input
                  type="checkbox"
                  checked={newPending}
                  onChange={(e) => setNewPending(e.target.checked)}
                  className="rounded border-zinc-700"
                />
                Pending
              </label>
              <button
                onClick={handleCreate}
                disabled={!newAmount}
                className="rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Breakdown */}
      {sortedCategories.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <h2 className="mb-3 text-sm font-medium text-zinc-200">Category Breakdown</h2>
          <div className="space-y-2">
            {sortedCategories.map(([category, total]) => {
              const pct = expenses > 0 ? (total / expenses) * 100 : 0;
              return (
                <div key={category} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-xs text-zinc-400">{category}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-zinc-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-xs text-zinc-500">
                    {formatCurrency(total)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
        <div className="border-b border-zinc-800 px-4 py-3">
          <h2 className="text-sm font-medium text-zinc-200">Transactions</h2>
        </div>
        <div className="divide-y divide-zinc-800/60">
          {transactions.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-zinc-600">
              No transactions for this month
            </p>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="flex items-center gap-3 px-4 py-3">
                {tx.type === "income" ? (
                  <TrendingUp className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 shrink-0 text-red-500" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-zinc-300">
                    {tx.category}
                    {tx.notes && <span className="ml-2 text-xs text-zinc-600">· {tx.notes}</span>}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-600">
                    <span>{tx.date}</span>
                    <span>{tx.scope}</span>
                    {tx.pending && <span className="text-yellow-500">PENDING</span>}
                  </div>
                </div>
                <span
                  className={cn(
                    "text-sm font-medium",
                    tx.type === "income" ? "text-emerald-400" : "text-red-400"
                  )}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatCurrency(tx.amount / 100)}
                </span>
                <button
                  onClick={() => handleDelete(tx)}
                  className="shrink-0 text-zinc-700 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}