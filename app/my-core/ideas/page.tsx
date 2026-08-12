"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Lightbulb, Search, Trash2, Zap } from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import {
  queryDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
} from "@/lib/my-core/services/firestore";
import type { Idea, IdeaStatus, IdeaPotential } from "@/lib/my-core/types";
import { cn } from "@/lib/utils";

const STATUSES: { value: IdeaStatus; label: string; color: string }[] = [
  { value: "IDEA", label: "Idea", color: "bg-zinc-500" },
  { value: "RESEARCH", label: "Research", color: "bg-blue-500" },
  { value: "VALIDATING", label: "Validating", color: "bg-yellow-500" },
  { value: "BUILDING", label: "Building", color: "bg-orange-500" },
  { value: "LAUNCHED", label: "Launched", color: "bg-emerald-500" },
  { value: "ARCHIVED", label: "Archived", color: "bg-zinc-700" },
];

const POTENTIALS: { value: IdeaPotential; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "gamechanger", label: "Game Changer" },
];

const CATEGORIES = [
  "Startup", "Product", "Content", "Engineering", "Marketing", "Personal", "Learning", "Random",
];

export default function IdeasPage() {
  const { user } = useMyCoreAuth();
  const searchParams = useSearchParams();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(searchParams.get("new") === "1");
  const [search, setSearch] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Random");
  const [newPotential, setNewPotential] = useState<IdeaPotential>("medium");

  const loadIdeas = useCallback(async () => {
    if (!user) return;
    try {
      const data = await queryDocuments<Idea>(user.uid, "ideas", {
        orderBy: { field: "createdAt", direction: "desc" },
        limit: 200,
      });
      setIdeas(data);
    } catch (error) {
      console.error("Load ideas error:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadIdeas();
  }, [loadIdeas]);

  const handleCreate = async () => {
    if (!user || !newTitle.trim()) return;
    try {
      await createDocument<Idea>(user.uid, "ideas", {
        title: newTitle.trim(),
        category: newCategory,
        tags: [],
        potential: newPotential,
        status: "IDEA",
        processed: false,
      });
      setNewTitle("");
      setShowNew(false);
      loadIdeas();
    } catch (error) {
      console.error("Create idea error:", error);
    }
  };

  const handleStatusChange = async (idea: Idea, status: IdeaStatus) => {
    if (!user) return;
    try {
      await updateDocument(user.uid, "ideas", idea.id, {
        status,
        processed: status !== "IDEA",
      });
      loadIdeas();
    } catch (error) {
      console.error("Update idea error:", error);
    }
  };

  const handleDelete = async (idea: Idea) => {
    if (!user) return;
    if (!confirm(`Delete idea "${idea.title}"?`)) return;
    try {
      await deleteDocument(user.uid, "ideas", idea.id);
      loadIdeas();
    } catch (error) {
      console.error("Delete idea error:", error);
    }
  };

  const filteredIdeas = ideas.filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-zinc-100">Ideas</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-600" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ideas..."
              className="w-40 rounded-md border border-zinc-800 bg-zinc-900 py-1.5 pl-8 pr-3 text-xs text-zinc-300 placeholder-zinc-600 outline-none focus:border-zinc-700 sm:w-56"
            />
          </div>
          <button
            onClick={() => setShowNew(!showNew)}
            className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Capture Idea
          </button>
        </div>
      </div>

      {/* New Idea Form */}
      {showNew && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="What's your idea?"
              className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
              autoFocus
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={newPotential}
              onChange={(e) => setNewPotential(e.target.value as IdeaPotential)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
            >
              {POTENTIALS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              onClick={handleCreate}
              disabled={!newTitle.trim()}
              className="rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
            >
              Capture
            </button>
          </div>
        </div>
      )}

      {/* Ideas Grid */}
      {filteredIdeas.length === 0 ? (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-16 text-center">
          <Lightbulb className="mx-auto mb-3 h-8 w-8 text-zinc-700" />
          <p className="text-sm text-zinc-600">
            {search ? "No ideas match your search" : "No ideas yet. Capture your first idea!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredIdeas.map((idea) => {
            const statusColor = STATUSES.find((s) => s.value === idea.status)?.color;
            return (
              <div
                key={idea.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 transition-colors hover:border-zinc-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-200">{idea.title}</p>
                    <p className="mt-1 text-[11px] text-zinc-600">{idea.category}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(idea)}
                    className="shrink-0 text-zinc-700 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      statusColor
                    )}
                  >
                    {idea.status}
                  </span>
                  {idea.potential === "gamechanger" && (
                    <Zap className="h-3.5 w-3.5 text-yellow-500" />
                  )}
                </div>

                <select
                  value={idea.status}
                  onChange={(e) => handleStatusChange(idea, e.target.value as IdeaStatus)}
                  className="mt-3 w-full rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-400 outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}