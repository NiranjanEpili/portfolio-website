"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Bell, Trash2, Clock, Repeat } from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import {
  queryDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
} from "@/lib/my-core/services/firestore";
import type { Reminder, ReminderType } from "@/lib/my-core/types";

const REMINDER_TYPES: { value: ReminderType; label: string }[] = [
  { value: "one_time", label: "One-time" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
  { value: "deadline", label: "Deadline" },
  { value: "follow_up", label: "Follow-up" },
];

export default function RemindersPage() {
  const { user } = useMyCoreAuth();
  const searchParams = useSearchParams();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(searchParams.get("new") === "1");
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<ReminderType>("one_time");
  const [newDueAt, setNewDueAt] = useState("");
  const [newChannel, setNewChannel] = useState<("browser" | "in_app" | "email" | "calendar")[]>(["in_app"]);

  const loadReminders = useCallback(async () => {
    if (!user) return;
    try {
      const data = await queryDocuments<Reminder>(user.uid, "reminders", {
        orderBy: { field: "dueAt", direction: "asc" },
        limit: 100,
      });
      setReminders(data);
    } catch (error) {
      console.error("Load reminders error:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const handleCreate = async () => {
    if (!user || !newTitle.trim()) return;
    try {
      await createDocument<Reminder>(user.uid, "reminders", {
        title: newTitle.trim(),
        type: newType,
        dueAt: newDueAt ? new Date(newDueAt).toISOString() : new Date().toISOString(),
        channel: newChannel,
        fired: false,
      });
      setNewTitle("");
      setNewDueAt("");
      setShowNew(false);
      loadReminders();
    } catch (error) {
      console.error("Create reminder error:", error);
    }
  };

  const handleDelete = async (reminder: Reminder) => {
    if (!user) return;
    if (!confirm(`Delete reminder "${reminder.title}"?`)) return;
    try {
      await deleteDocument(user.uid, "reminders", reminder.id);
      loadReminders();
    } catch (error) {
      console.error("Delete reminder error:", error);
    }
  };

  const handleToggleFired = async (reminder: Reminder) => {
    if (!user) return;
    try {
      await updateDocument(user.uid, "reminders", reminder.id, {
        fired: !reminder.fired,
      });
      loadReminders();
    } catch (error) {
      console.error("Toggle reminder error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
      </div>
    );
  }

  const upcoming = reminders.filter((r) => !r.fired);
  const fired = reminders.filter((r) => r.fired);

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-100">Reminders</h1>
        <button
          onClick={() => setShowNew(!showNew)}
          className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Reminder
        </button>
      </div>

      {/* New Reminder Form */}
      {showNew && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex flex-col gap-3">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Reminder title..."
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
              autoFocus
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as ReminderType)}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
              >
                {REMINDER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <input
                type="datetime-local"
                value={newDueAt}
                onChange={(e) => setNewDueAt(e.target.value)}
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
        </div>
      )}

      {/* Upcoming */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
        <div className="border-b border-zinc-800 px-4 py-3">
          <h2 className="text-sm font-medium text-zinc-200">Upcoming</h2>
        </div>
        <div className="divide-y divide-zinc-800/60">
          {upcoming.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-zinc-600">No upcoming reminders</p>
          ) : (
            upcoming.map((reminder) => (
              <div key={reminder.id} className="flex items-center gap-3 px-4 py-3">
                <button
                  onClick={() => handleToggleFired(reminder)}
                  className="shrink-0 text-zinc-600 hover:text-zinc-400"
                >
                  <Bell className="h-4 w-4" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-zinc-300">{reminder.title}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-600">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(reminder.dueAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {reminder.type !== "one_time" && (
                      <span className="flex items-center gap-1">
                        <Repeat className="h-3 w-3" />
                        {reminder.type}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(reminder)}
                  className="shrink-0 text-zinc-700 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Fired */}
      {fired.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
          <div className="border-b border-zinc-800 px-4 py-3">
            <h2 className="text-sm font-medium text-zinc-500">Completed</h2>
          </div>
          <div className="divide-y divide-zinc-800/60">
            {fired.map((reminder) => (
              <div key={reminder.id} className="flex items-center gap-3 px-4 py-3 opacity-50">
                <Bell className="h-4 w-4 shrink-0 text-zinc-600" />
                <span className="flex-1 truncate text-sm text-zinc-400 line-through">
                  {reminder.title}
                </span>
                <button
                  onClick={() => handleDelete(reminder)}
                  className="shrink-0 text-zinc-700 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}