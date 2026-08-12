"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  Flag,
  CalendarDays,
  List,
  Kanban,
} from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import {
  queryDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  logActivity,
} from "@/lib/my-core/services/firestore";
import type { Task, TaskStatus, TaskPriority } from "@/lib/my-core/types";
import { cn } from "@/lib/utils";

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Review" },
  { value: "done", label: "Done" },
];

const PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: "low", label: "Low", color: "bg-zinc-500" },
  { value: "medium", label: "Medium", color: "bg-yellow-500" },
  { value: "high", label: "High", color: "bg-orange-500" },
  { value: "urgent", label: "Urgent", color: "bg-red-500" },
];

export default function TasksPage() {
  const { user } = useMyCoreAuth();
  const searchParams = useSearchParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(searchParams.get("new") === "1");
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("medium");
  const [newDueDate, setNewDueDate] = useState("");
  const [newDueTime, setNewDueTime] = useState("");

  const loadTasks = useCallback(async () => {
    if (!user) return;
    try {
      const data = await queryDocuments<Task>(user.uid, "tasks", {
        orderBy: { field: "createdAt", direction: "desc" },
        limit: 200,
      });
      setTasks(data);
    } catch (error) {
      console.error("Load tasks error:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleCreate = async () => {
    if (!user || !newTitle.trim()) return;
    try {
      await createDocument<Task>(user.uid, "tasks", {
        title: newTitle.trim(),
        status: "todo",
        priority: newPriority,
        dueDate: newDueDate || null,
        dueTime: newDueTime || null,
        tags: [],
        reminder: false,
        recurrence: null,
      });
      await logActivity(user.uid, "task_created", newTitle.trim(), "task");
      setNewTitle("");
      setNewDueDate("");
      setNewDueTime("");
      setShowNew(false);
      loadTasks();
    } catch (error) {
      console.error("Create task error:", error);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    if (!user) return;
    const isDone = task.status === "done";
    try {
      await updateDocument(user.uid, "tasks", task.id, {
        status: isDone ? "todo" : "done",
        completedAt: isDone ? null : new Date(),
      });
      if (!isDone) {
        await logActivity(user.uid, "task_completed", task.title, "task", task.id);
      }
      loadTasks();
    } catch (error) {
      console.error("Toggle task error:", error);
    }
  };

  const handleDelete = async (task: Task) => {
    if (!user) return;
    if (!confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteDocument(user.uid, "tasks", task.id);
      loadTasks();
    } catch (error) {
      console.error("Delete task error:", error);
    }
  };

  const handleStatusChange = async (task: Task, status: TaskStatus) => {
    if (!user) return;
    try {
      await updateDocument(user.uid, "tasks", task.id, { status });
      loadTasks();
    } catch (error) {
      console.error("Update status error:", error);
    }
  };

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  const today = new Date().toISOString().split("T")[0];

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-zinc-100">Tasks</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-600" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="w-40 rounded-md border border-zinc-800 bg-zinc-900 py-1.5 pl-8 pr-3 text-xs text-zinc-300 placeholder-zinc-600 outline-none focus:border-zinc-700 sm:w-56"
            />
          </div>
          <div className="flex rounded-md border border-zinc-800">
            <button
              onClick={() => setView("list")}
              className={cn(
                "rounded-l-md p-1.5",
                view === "list" ? "bg-zinc-800 text-zinc-200" : "text-zinc-600 hover:text-zinc-400"
              )}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("kanban")}
              className={cn(
                "rounded-r-md p-1.5",
                view === "kanban" ? "bg-zinc-800 text-zinc-200" : "text-zinc-600 hover:text-zinc-400"
              )}
            >
              <Kanban className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => setShowNew(!showNew)}
            className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Task
          </button>
        </div>
      </div>

      {/* New Task Form */}
      {showNew && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Task title..."
              className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
              autoFocus
            />
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
            >
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
            />
            <input
              type="time"
              value={newDueTime}
              onChange={(e) => setNewDueTime(e.target.value)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
            />
            <button
              onClick={handleCreate}
              disabled={!newTitle.trim()}
              className="rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
            >
              Create
            </button>
          </div>
        </div>
      )}

      {/* List View */}
      {view === "list" && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
          {filteredTasks.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-zinc-600">
              {search ? "No tasks match your search" : "No tasks yet. Create your first task!"}
            </p>
          ) : (
            <div className="divide-y divide-zinc-800/60">
              {filteredTasks.map((task) => {
                const isOverdue =
                  task.dueDate && task.dueDate < today && task.status !== "done";
                return (
                  <div key={task.id} className="flex items-center gap-3 px-4 py-3">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className="shrink-0 text-zinc-600 hover:text-zinc-400"
                    >
                      {task.status === "done" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate text-sm",
                          task.status === "done"
                            ? "text-zinc-600 line-through"
                            : "text-zinc-300"
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-600">
                        <span className="flex items-center gap-1">
                          <Flag className="h-3 w-3" />
                          {task.priority}
                        </span>
                        {task.dueDate && (
                          <span
                            className={cn(
                              "flex items-center gap-1",
                              isOverdue && "text-red-500"
                            )}
                          >
                            <Clock className="h-3 w-3" />
                            {task.dueDate}
                            {task.dueTime && ` ${task.dueTime}`}
                          </span>
                        )}
                      </div>
                    </div>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                      className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-400 outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleDelete(task)}
                      className="shrink-0 text-zinc-700 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Kanban View */}
      {view === "kanban" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STATUSES.map((status) => {
            const statusTasks = filteredTasks.filter((t) => t.status === status.value);
            return (
              <div key={status.value} className="rounded-lg border border-zinc-800 bg-zinc-900/30">
                <div className="border-b border-zinc-800 px-3 py-2">
                  <h3 className="text-xs font-medium text-zinc-400">
                    {status.label}
                    <span className="ml-2 text-zinc-600">{statusTasks.length}</span>
                  </h3>
                </div>
                <div className="space-y-2 p-2">
                  {statusTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-md border border-zinc-800 bg-zinc-900 p-3"
                    >
                      <p className="text-sm text-zinc-300">{task.title}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            PRIORITIES.find((p) => p.value === task.priority)?.color
                          )}
                        />
                        {task.dueDate && (
                          <span className="text-[10px] text-zinc-600">{task.dueDate}</span>
                        )}
                      </div>
                    </div>
                  ))}
                  {statusTasks.length === 0 && (
                    <p className="px-2 py-4 text-center text-[11px] text-zinc-700">Empty</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}