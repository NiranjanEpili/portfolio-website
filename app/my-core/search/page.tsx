"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, CheckSquare, Lightbulb, Wallet, FileText, Users, FolderKanban } from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import { queryDocuments } from "@/lib/my-core/services/firestore";
import type { Task, Idea, Transaction, Client, Project } from "@/lib/my-core/types";

export default function SearchPage() {
  const { user } = useMyCoreAuth();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<{
    tasks: Task[];
    ideas: Idea[];
    transactions: Transaction[];
    clients: Client[];
    projects: Project[];
  }>({ tasks: [], ideas: [], transactions: [], clients: [], projects: [] });
  const [loading, setLoading] = useState(false);

  const performSearch = useCallback(
    async (q: string) => {
      if (!user || !q.trim()) {
        setResults({ tasks: [], ideas: [], transactions: [], clients: [], projects: [] });
        return;
      }
      setLoading(true);
      try {
        const lower = q.toLowerCase();
        const [tasks, ideas, transactions, clients, projects] = await Promise.all([
          queryDocuments<Task>(user.uid, "tasks", { limit: 20 }),
          queryDocuments<Idea>(user.uid, "ideas", { limit: 20 }),
          queryDocuments<Transaction>(user.uid, "transactions", { limit: 20 }),
          queryDocuments<Client>(user.uid, "clients", { limit: 20 }),
          queryDocuments<Project>(user.uid, "projects", { limit: 20 }),
        ]);

        setResults({
          tasks: tasks.filter((t) => t.title.toLowerCase().includes(lower)),
          ideas: ideas.filter((i) => i.title.toLowerCase().includes(lower)),
          transactions: transactions.filter(
            (t) => t.category.toLowerCase().includes(lower) || (t.notes || "").toLowerCase().includes(lower)
          ),
          clients: clients.filter((c) => c.name.toLowerCase().includes(lower)),
          projects: projects.filter((p) => p.name.toLowerCase().includes(lower)),
        });
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => performSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query, performSearch]);

  const totalResults =
    results.tasks.length +
    results.ideas.length +
    results.transactions.length +
    results.clients.length +
    results.projects.length;

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
      <h1 className="text-xl font-semibold text-zinc-100">Search</h1>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search across tasks, ideas, money, clients, projects..."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
          autoFocus
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
        </div>
      ) : query.trim() ? (
        <>
          <p className="text-xs text-zinc-600">{totalResults} results</p>

          {/* Tasks */}
          {results.tasks.length > 0 && (
            <Section title="Tasks" icon={CheckSquare}>
              {results.tasks.map((task) => (
                <Link key={task.id} href="/my-core/tasks" className="block px-4 py-2.5 hover:bg-zinc-800/30">
                  <p className="text-sm text-zinc-300">{task.title}</p>
                  <p className="text-[11px] text-zinc-600">{task.status} · {task.priority}</p>
                </Link>
              ))}
            </Section>
          )}

          {/* Ideas */}
          {results.ideas.length > 0 && (
            <Section title="Ideas" icon={Lightbulb}>
              {results.ideas.map((idea) => (
                <Link key={idea.id} href="/my-core/ideas" className="block px-4 py-2.5 hover:bg-zinc-800/30">
                  <p className="text-sm text-zinc-300">{idea.title}</p>
                  <p className="text-[11px] text-zinc-600">{idea.category} · {idea.status}</p>
                </Link>
              ))}
            </Section>
          )}

          {/* Transactions */}
          {results.transactions.length > 0 && (
            <Section title="Transactions" icon={Wallet}>
              {results.transactions.map((tx) => (
                <Link key={tx.id} href="/my-core/money" className="block px-4 py-2.5 hover:bg-zinc-800/30">
                  <p className="text-sm text-zinc-300">{tx.category}</p>
                  <p className="text-[11px] text-zinc-600">
                    {tx.type} · ₹{(tx.amount / 100).toLocaleString("en-IN")} · {tx.date}
                  </p>
                </Link>
              ))}
            </Section>
          )}

          {/* Clients */}
          {results.clients.length > 0 && (
            <Section title="Clients" icon={Users}>
              {results.clients.map((client) => (
                <Link key={client.id} href="/my-core/clients" className="block px-4 py-2.5 hover:bg-zinc-800/30">
                  <p className="text-sm text-zinc-300">{client.name}</p>
                  <p className="text-[11px] text-zinc-600">{client.company || client.status}</p>
                </Link>
              ))}
            </Section>
          )}

          {/* Projects */}
          {results.projects.length > 0 && (
            <Section title="Projects" icon={FolderKanban}>
              {results.projects.map((project) => (
                <Link key={project.id} href="/my-core/projects" className="block px-4 py-2.5 hover:bg-zinc-800/30">
                  <p className="text-sm text-zinc-300">{project.name}</p>
                  <p className="text-[11px] text-zinc-600">{project.status} · {project.progress}%</p>
                </Link>
              ))}
            </Section>
          )}

          {totalResults === 0 && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-10 text-center">
              <p className="text-sm text-zinc-600">No results found for "{query}"</p>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-10 text-center">
          <p className="text-sm text-zinc-600">Type to search across your entire My Core</p>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: any;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/50">
      <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-2.5">
        <Icon className="h-3.5 w-3.5 text-zinc-500" />
        <h2 className="text-xs font-medium text-zinc-400">{title}</h2>
      </div>
      <div className="divide-y divide-zinc-800/60">{children}</div>
    </div>
  );
}