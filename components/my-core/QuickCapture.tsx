"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  Bell,
  Wallet,
  Lightbulb,
  FileText,
  FolderKanban,
  Search,
  X,
  ArrowRight,
} from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import { createDocument, logActivity } from "@/lib/my-core/services/firestore";
import type { Task, Reminder, Transaction, Idea } from "@/lib/my-core/types";

interface QuickCaptureProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Deterministic natural language parser for V1
// Examples:
//   "Remind me tomorrow at 10 AM to call the client"
//   "Add task: buy groceries"
//   "Add expense: 500 for lunch"
//   "Add income: 5000 from client"
//   "Idea: build a SaaS"
function parseInput(input: string): {
  type: "task" | "reminder" | "expense" | "income" | "idea" | "note" | "search";
  title: string;
  dueDate?: string;
  dueTime?: string;
  amount?: number;
} | null {
  const text = input.trim();
  if (!text) return null;

  const lower = text.toLowerCase();

  // Reminder pattern
  if (lower.startsWith("remind me") || lower.startsWith("remind")) {
    const title = text.replace(/^remind me\s+/i, "").replace(/^remind\s+/i, "");
    return { type: "reminder", title };
  }

  // Task pattern
  if (lower.startsWith("task:") || lower.startsWith("add task")) {
    const title = text.replace(/^task:\s*/i, "").replace(/^add task\s*/i, "");
    return { type: "task", title };
  }

  // Expense pattern
  if (lower.startsWith("expense:") || lower.startsWith("add expense") || lower.startsWith("spent")) {
    const title = text
      .replace(/^expense:\s*/i, "")
      .replace(/^add expense\s*/i, "")
      .replace(/^spent\s*/i, "");
    const amountMatch = title.match(/(?:rs\.?|inr|₹)\s*(\d+(?:\.\d+)?)/i) || title.match(/(\d+(?:\.\d+)?)\s*(?:rs\.?|inr|₹)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : undefined;
    return { type: "expense", title: title.replace(/(?:rs\.?|inr|₹)\s*\d+(?:\.\d+)?/i, "").trim(), amount };
  }

  // Income pattern
  if (lower.startsWith("income:") || lower.startsWith("add income") || lower.startsWith("received")) {
    const title = text
      .replace(/^income:\s*/i, "")
      .replace(/^add income\s*/i, "")
      .replace(/^received\s*/i, "");
    const amountMatch = title.match(/(?:rs\.?|inr|₹)\s*(\d+(?:\.\d+)?)/i) || title.match(/(\d+(?:\.\d+)?)\s*(?:rs\.?|inr|₹)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : undefined;
    return { type: "income", title: title.replace(/(?:rs\.?|inr|₹)\s*\d+(?:\.\d+)?/i, "").trim(), amount };
  }

  // Idea pattern
  if (lower.startsWith("idea:") || lower.startsWith("add idea") || lower.startsWith("idea ")) {
    const title = text.replace(/^idea:\s*/i, "").replace(/^add idea\s*/i, "").replace(/^idea\s+/i, "");
    return { type: "idea", title };
  }

  // Note pattern
  if (lower.startsWith("note:") || lower.startsWith("add note")) {
    const title = text.replace(/^note:\s*/i, "").replace(/^add note\s*/i, "");
    return { type: "note", title };
  }

  // Search pattern
  if (lower.startsWith("search ") || lower.startsWith("find ")) {
    const title = text.replace(/^search\s+/i, "").replace(/^find\s+/i, "");
    return { type: "search", title };
  }

  // Default to task
  return { type: "task", title: text };
}

export function QuickCapture({ open, onOpenChange }: QuickCaptureProps) {
  const { user } = useMyCoreAuth();
  const router = useRouter();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    if (open) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  if (!open || !user) return null;

  const parsed = parseInput(input);

  const handleSubmit = async () => {
    if (!input.trim() || !user) return;
    setLoading(true);

    try {
      const parsed = parseInput(input);
      if (!parsed) return;

      const uid = user.uid;

      switch (parsed.type) {
        case "task": {
          await createDocument<Task>(uid, "tasks", {
            title: parsed.title,
            status: "todo",
            priority: "medium",
            tags: [],
            reminder: false,
            recurrence: null,
          });
          await logActivity(uid, "task_created", parsed.title, "task");
          break;
        }
        case "reminder": {
          await createDocument<Reminder>(uid, "reminders", {
            title: parsed.title,
            type: "one_time",
            dueAt: new Date().toISOString(),
            channel: ["in_app"],
            fired: false,
          });
          break;
        }
        case "expense": {
          await createDocument<Transaction>(uid, "transactions", {
            type: "expense",
            amount: parsed.amount || 0,
            category: "Other",
            date: new Date().toISOString().split("T")[0],
            scope: "personal",
            pending: false,
            recurring: false,
          });
          await logActivity(uid, "transaction_created", `Expense: ${parsed.amount}`, "Transaction");
          break;
        }
        case "income": {
          await createDocument<Transaction>(uid, "transactions", {
            type: "income",
            amount: parsed.amount || 0,
            category: "Other",
            date: new Date().toISOString().split("T")[0],
            scope: "personal",
            pending: false,
            recurring: false,
          });
          await logActivity(uid, "transaction_created", `Income: ${parsed.amount}`, "Transaction");
          break;
        }
        case "idea": {
          await createDocument<Idea>(uid, "ideas", {
            title: parsed.title,
            category: "Random",
            tags: [],
            potential: "medium",
            status: "IDEA",
            processed: false,
          });
          break;
        }
        case "note": {
          await createDocument(uid, "notes", {
            title: parsed.title,
            content: "",
            tags: [],
            category: "Personal",
          });
          break;
        }
        case "search": {
          router.push(`/my-core/search?q=${encodeURIComponent(parsed.title)}`);
          break;
        }
      }

      setInput("");
      onOpenChange(false);
    } catch (error) {
      console.error("Quick capture error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 pt-[15vh]">
      <div className="w-full max-w-lg rounded-xl border border-zinc-800 bg-[#0d0d0d] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Add task, remind me..., expense, income, idea, note, search..."
            className="flex-1 bg-transparent text-sm text-zinc-200 placeholder-zinc-600 outline-none"
          />
          <button
            onClick={() => onOpenChange(false)}
            className="rounded p-1 text-zinc-600 hover:text-zinc-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {parsed && (
          <div className="flex items-center gap-2 border-b border-zinc-800/60 px-4 py-2.5">
            <span className="text-xs text-zinc-600">Creating:</span>
            <span className="flex items-center gap-1.5 rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
              {parsed.type === "task" && <CheckSquare className="h-3 w-3" />}
              {parsed.type === "reminder" && <Bell className="h-3 w-3" />}
              {parsed.type === "expense" && <Wallet className="h-3 w-3" />}
              {parsed.type === "income" && <Wallet className="h-3 w-3" />}
              {parsed.type === "idea" && <Lightbulb className="h-3 w-3" />}
              {parsed.type === "note" && <FileText className="h-3 w-3" />}
              {parsed.type === "search" && <Search className="h-3 w-3" />}
              {parsed.type}
            </span>
            <ArrowRight className="h-3 w-3 text-zinc-600" />
            <span className="truncate text-xs text-zinc-400">{parsed.title}</span>
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-3 text-[11px] text-zinc-600">
            <span>
              <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5">Enter</kbd> to create
            </span>
            <span>
              <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5">Esc</kbd> to close
            </span>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || loading}
            className="rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}