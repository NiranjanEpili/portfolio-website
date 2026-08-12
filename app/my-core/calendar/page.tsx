"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus, CalendarDays } from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import { queryDocuments } from "@/lib/my-core/services/firestore";
import type { Task, Reminder } from "@/lib/my-core/types";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const { user } = useMyCoreAuth();
  const searchParams = useSearchParams();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const monthStart = new Date(year, month, 1).toISOString().split("T")[0];
      const monthEnd = new Date(year, month + 1, 0).toISOString().split("T")[0];

      const [taskData, reminderData] = await Promise.all([
        queryDocuments<Task>(user.uid, "tasks", {
          where: [
            { field: "dueDate", op: ">=", value: monthStart },
            { field: "dueDate", op: "<=", value: monthEnd },
          ],
          limit: 100,
        }),
        queryDocuments<Reminder>(user.uid, "reminders", {
          limit: 100,
        }),
      ]);

      setTasks(taskData);
      setReminders(reminderData);
    } catch (error) {
      console.error("Calendar load error:", error);
    } finally {
      setLoading(false);
    }
  }, [user, year, month]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Build calendar grid
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (Date | null)[] = [];

  // Leading empty cells
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  // Days of month
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(new Date(year, month, d));
  }

  const today = new Date().toISOString().split("T")[0];

  const getDayEvents = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    const dayTasks = tasks.filter((t) => t.dueDate === dateStr);
    const dayReminders = reminders.filter(
      (r) => new Date(r.dueAt).toISOString().split("T")[0] === dateStr
    );
    return { tasks: dayTasks, reminders: dayReminders };
  };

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
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-zinc-100">
            {currentDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </h1>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              className="rounded-md border border-zinc-800 p-1.5 text-zinc-500 hover:text-zinc-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              className="rounded-md border border-zinc-800 p-1.5 text-zinc-500 hover:text-zinc-300"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="ml-1 rounded-md border border-zinc-800 px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-300"
            >
              Today
            </button>
          </div>
        </div>
        <button
          onClick={() => window.open("https://calendar.google.com", "_blank")}
          className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
        >
          <CalendarDays className="h-3.5 w-3.5" />
          Open Google Calendar
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-zinc-800">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="px-2 py-2 text-center text-[11px] font-medium text-zinc-600">
              {day}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7">
          {days.map((date, i) => {
            if (!date) {
              return <div key={`empty-${i}`} className="min-h-24 border-b border-r border-zinc-800/40" />;
            }

            const dateStr = date.toISOString().split("T")[0];
            const isToday = dateStr === today;
            const { tasks: dayTasks, reminders: dayReminders } = getDayEvents(date);
            const eventCount = dayTasks.length + dayReminders.length;

            return (
              <div
                key={dateStr}
                className={cn(
                  "min-h-24 border-b border-r border-zinc-800/40 p-1.5",
                  isToday && "bg-zinc-800/30"
                )}
              >
                <div
                  className={cn(
                    "mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs",
                    isToday ? "bg-zinc-200 font-semibold text-zinc-900" : "text-zinc-500"
                  )}
                >
                  {date.getDate()}
                </div>
                {eventCount > 0 && (
                  <div className="space-y-0.5">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className="truncate rounded bg-blue-900/30 px-1.5 py-0.5 text-[10px] text-blue-300"
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayReminders.slice(0, 1).map((reminder) => (
                      <div
                        key={reminder.id}
                        className="truncate rounded bg-yellow-900/30 px-1.5 py-0.5 text-[10px] text-yellow-300"
                      >
                        {reminder.title}
                      </div>
                    ))}
                    {eventCount > 3 && (
                      <div className="px-1.5 text-[10px] text-zinc-600">
                        +{eventCount - 3} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[11px] text-zinc-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          Tasks
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-yellow-500" />
          Reminders
        </span>
      </div>
    </div>
  );
}