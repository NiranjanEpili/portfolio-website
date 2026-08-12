"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Bell,
  Wallet,
  Lightbulb,
  FileText,
  FolderKanban,
  CalendarDays,
  Plus,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertCircle,
} from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import { queryDocuments, toDate } from "@/lib/my-core/services/firestore";
import type { Task, Reminder, Transaction, Idea } from "@/lib/my-core/types";

const QUICK_ACTIONS = [
  { label: "Add Task", href: "/my-core/tasks?new=1", icon: CheckSquare },
  { label: "Add Reminder", href: "/my-core/reminders?new=1", icon: Bell },
  { label: "Add Expense", href: "/my-core/money?new=expense", icon: TrendingDown },
  { label: "Add Income", href: "/my-core/money?new=income", icon: TrendingUp },
  { label: "Add Idea", href: "/my-core/ideas?new=1", icon: Lightbulb },
  { label: "Add Note", href: "/my-core/notes?new=1", icon: FileText },
  { label: "Add Project", href: "/my-core/projects?new=1", icon: FolderKanban },
  { label: "Add Event", href: "/my-core/calendar?new=1", icon: CalendarDays },
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardPage() {
  const { user } = useMyCoreAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());

  // Update clock every minute
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!user) return;

    const today = new Date().toISOString().split("T")[0];
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0];

    const load = async () => {
      try {
        const [taskData, reminderData, txData, ideaData] = await Promise.all([
          // Today's tasks + overdue
          queryDocuments<Task>(user.uid, "tasks", {
            where: [{ field: "status", op: "!=", value: "done" }],
            orderBy: { field: "dueDate", direction: "asc" },
            limit: 10,
          }),
          // Upcoming reminders
          queryDocuments<Reminder>(user.uid, "reminders", {
            where: [{ field: "fired", op: "==", value: false }],
            orderBy: { field: "dueAt", direction: "asc" },
            limit: 5,
          }),
          // This month's transactions
          queryDocuments<Transaction>(user.uid, "transactions", {
            where: [{ field: "date", op: ">=", value: monthStart }],
            orderBy: { field: "date", direction: "desc" },
            limit: 50,
          }),
          // Recent ideas
          queryDocuments<Idea>(user.uid, "ideas", {
            orderBy: { field: "createdAt", direction: "desc" },
            limit: 5,
          }),
        ]);

        setTasks(taskData);
        setReminders(reminderData);
        setTransactions(txData);
        setIdeas(ideaData);
      } catch (error) {
        console.error("Dashboard load error:", error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
      </div>
    );
  }

  const todayTasks = tasks.filter((t) => t.dueDate === new Date().toISOString().split("T")[0]);
  const overdueTasks = tasks.filter((t) => t.dueDate && t.dueDate < new Date().toISOString().split("T")[0]);
  const pendingTasks = tasks.filter((t) => t.status !== "done");
  const completedTasks = tasks.filter((t) => t.status === "done");

  const monthlyIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  const savings = monthlyIncome - monthlyExpenses;
  const pendingPayments = transactions.filter((t) => t.pending).length;

  const unprocessedIdeas = ideas.filter((i) => !i.processed);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-zinc-100">
          {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
        </h1>
        <p className="text-sm text-zinc-500">
          {now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        {QUICK_ACTIONS.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="flex flex-col items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-3 text-center transition-colors hover:border-zinc-700 hover:bg-zinc-800/50"
          >
            <action.icon className="h-4 w-4 text-zinc-400" />
            <span className="text-[11px] text-zinc-400">{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Tasks */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Tasks</span>
            <CheckSquare className="h-4 w-4 text-zinc-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">{pendingTasks.length}</div>
          <div className="mt-1 text-[11px] text-zinc-600">
            {completedTasks.length} done · {overdueTasks.length} overdue
          </div>
        </div>

        {/* Money */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">This Month</span>
            <Wallet className="h-4 w-4 text-zinc-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">{formatCurrency(savings)}</div>
          <div className="mt-1 text-[11px] text-zinc-600">
            {formatCurrency(monthlyIncome)} in · {formatCurrency(monthlyExpenses)} out
          </div>
        </div>

        {/* Reminders */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Reminders</span>
            <Bell className="h-4 w-4 text-zinc-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">{reminders.length}</div>
          <div className="mt-1 text-[11px] text-zinc-600">upcoming</div>
        </div>

        {/* Ideas */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Ideas</span>
            <Lightbulb className="h-4 w-4 text-zinc-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">{unprocessedIdeas.length}</div>
          <div className="mt-1 text-[11px] text-zinc-600">unprocessed</div>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Tasks */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
            <h2 className="text-sm font-medium text-zinc-200">Today's Tasks</h2>
            <Link href="/my-core/tasks" className="text-xs text-zinc-500 hover:text-zinc-300">
              View all
            </Link>
          </div>
          <div className="divide-y divide-zinc-800/60">
            {todayTasks.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-zinc-600">No tasks for today</p>
            ) : (
              todayTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 px-4 py-3">
                  <div
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      task.priority === "urgent"
                        ? "bg-red-500"
                        : task.priority === "high"
                        ? "bg-orange-500"
                        : task.priority === "medium"
                        ? "bg-yellow-500"
                        : "bg-zinc-600"
                    }`}
                  />
                  <span className="flex-1 truncate text-sm text-zinc-300">{task.title}</span>
                  {task.dueTime && (
                    <span className="text-xs text-zinc-600">{task.dueTime}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Reminders */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
            <h2 className="text-sm font-medium text-zinc-200">Upcoming Reminders</h2>
            <Link href="/my-core/reminders" className="text-xs text-zinc-500 hover:text-zinc-300">
              View all
            </Link>
          </div>
          <div className="divide-y divide-zinc-800/60">
            {reminders.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-zinc-600">No upcoming reminders</p>
            ) : (
              reminders.map((reminder) => (
                <div key={reminder.id} className="flex items-center gap-3 px-4 py-3">
                  <Bell className="h-4 w-4 shrink-0 text-zinc-600" />
                  <span className="flex-1 truncate text-sm text-zinc-300">{reminder.title}</span>
                  <span className="text-xs text-zinc-600">
                    {new Date(reminder.dueAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <h2 className="text-sm font-medium text-zinc-200">Recent Transactions</h2>
          <Link href="/my-core/money" className="text-xs text-zinc-500 hover:text-zinc-300">
            View all
          </Link>
        </div>
        <div className="divide-y divide-zinc-800/60">
          {transactions.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-zinc-600">No transactions this month</p>
          ) : (
            transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="flex items-center gap-3 px-4 py-3">
                {tx.type === "income" ? (
                  <TrendingUp className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 shrink-0 text-red-500" />
                )}
                <span className="flex-1 truncate text-sm text-zinc-300">
                  {tx.category}
                  {tx.pending && <span className="ml-2 text-[10px] text-yellow-500">PENDING</span>}
                </span>
                <span
                  className={`text-sm font-medium ${
                    tx.type === "income" ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatCurrency(tx.amount)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}