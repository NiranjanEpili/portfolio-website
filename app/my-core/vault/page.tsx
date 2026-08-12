"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Plus,
  Search,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Lock,
  Globe,
  Server,
  Code,
  Wifi,
  Users,
  Cloud,
  FileKey,
  MoreHorizontal,
  UserRound,
} from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import {
  initializeVault,
  getVaultDEK,
  listVaultItems,
  createVaultItem,
  updateVaultItem,
  deleteVaultItem,
  decryptVaultItem,
  recordVaultAccess,
  DecryptedVaultItem,
} from "@/lib/my-core/vault/service";
import { generatePassword } from "@/lib/my-core/vault/crypto";
import type { VaultCategory } from "@/lib/my-core/types";
import { cn } from "@/lib/utils";

const CATEGORIES: { value: VaultCategory; icon: any; color: string }[] = [
  { value: "Websites", icon: Globe, color: "text-blue-400" },
  { value: "Servers", icon: Cloud, color: "text-emerald-400" },
  { value: "APIs", icon: KeyRound, color: "text-purple-400" },
  { value: "Social Media", icon: Users, color: "text-pink-400" },
  { value: "Developer", icon: FileKey, color: "text-orange-400" },
  { value: "Hosting", icon: Cloud, color: "text-cyan-400" },
  { value: "WiFi", icon: Wifi, color: "text-yellow-400" },
  { value: "Software Licenses", icon: FileKey, color: "text-green-400" },
  { value: "Other", icon: MoreHorizontal, color: "text-zinc-400" },
];

const AUTO_LOCK_MS = 5 * 60 * 1000; // 5 minutes

export default function VaultPage() {
  const { user } = useMyCoreAuth();
  const [items, setItems] = useState<DecryptedVaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<DecryptedVaultItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<VaultCategory | "all">("all");
  const lastActivityRef = useRef(Date.now());

  // Form state
  const [formName, setFormName] = useState("");
  const [formUsername, setFormUsername] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formCategory, setFormCategory] = useState<VaultCategory>("Websites");
  const [formTags, setFormTags] = useState("");

  // Auto-lock after 5 minutes of inactivity
  useEffect(() => {
    if (!unlocked) return;
    const resetTimer = () => {
      lastActivityRef.current = Date.now();
    };
    const checkLock = setInterval(() => {
      if (Date.now() - lastActivityRef.current > AUTO_LOCK_MS) {
        setUnlocked(false);
        setItems([]);
      }
    }, 30_000);

    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("keydown", resetTimer);
    window.addEventListener("click", resetTimer);

    return () => {
      clearInterval(checkLock);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("click", resetTimer);
    };
  }, [unlocked]);

  const handleUnlock = async () => {
    if (!user) return;
    setUnlocking(true);
    try {
      await initializeVault(user.uid);
      const dek = await getVaultDEK(user.uid);
      const rawItems = await listVaultItems(user.uid);
      const decrypted = await Promise.all(
        rawItems.map((item) => decryptVaultItem(dek, item))
      );
      setItems(decrypted);
      setUnlocked(true);
    } catch (error) {
      console.error("Vault unlock error:", error);
    } finally {
      setUnlocking(false);
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setItems([]);
    setShowPassword({});
  };

  const handleCreate = async () => {
    if (!user || !formName.trim()) return;
    try {
      const dek = await getVaultDEK(user.uid);
      await createVaultItem(user.uid, dek, {
        name: formName.trim(),
        username: formUsername,
        password: formPassword,
        url: formUrl,
        notes: formNotes,
        category: formCategory,
        tags: formTags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      setFormName("");
      setFormUsername("");
      setFormPassword("");
      setFormUrl("");
      setFormNotes("");
      setFormTags("");
      setShowNew(false);
      await handleUnlock();
    } catch (error) {
      console.error("Create vault item error:", error);
    }
  };

  const handleUpdate = async () => {
    if (!user || !editing || !formName.trim()) return;
    try {
      const dek = await getVaultDEK(user.uid);
      await updateVaultItem(user.uid, editing.id, dek, {
        name: formName.trim(),
        username: formUsername,
        password: formPassword,
        url: formUrl,
        notes: formNotes,
        category: formCategory,
        tags: formTags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      setEditing(null);
      setFormName("");
      setFormUsername("");
      setFormPassword("");
      setFormUrl("");
      setFormNotes("");
      setFormTags("");
      await handleUnlock();
    } catch (error) {
      console.error("Update vault item error:", error);
    }
  };

  const handleDelete = async (item: DecryptedVaultItem) => {
    if (!user) return;
    if (!confirm(`Delete "${item.name}" from vault?`)) return;
    try {
      await deleteVaultItem(user.uid, item.id);
      setItems(items.filter((i) => i.id !== item.id));
    } catch (error) {
      console.error("Delete vault item error:", error);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Copy error:", error);
    }
  };

  const handleAccess = async (item: DecryptedVaultItem) => {
    if (!user) return;
    try {
      await recordVaultAccess(user.uid, item.id);
    } catch (error) {
      console.error("Record access error:", error);
    }
  };

  const filteredItems = items.filter(
    (item) =>
      (categoryFilter === "all" || item.category === categoryFilter) &&
      (item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.username.toLowerCase().includes(search.toLowerCase()) ||
        item.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())))
  );

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
      </div>
    );
  }

  // Locked state
  if (!unlocked) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="w-full max-w-sm px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
            <Lock className="h-8 w-8 text-zinc-400" />
          </div>
          <h1 className="text-xl font-semibold text-zinc-100">Vault Locked</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Your credentials are encrypted. Unlock to view and manage them.
          </p>
          <button
            onClick={handleUnlock}
            disabled={unlocking}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            {unlocking ? "Unlocking..." : "Unlock Vault"}
          </button>
          <p className="mt-4 text-[11px] text-zinc-600">
            Auto-locks after 5 minutes of inactivity
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold text-zinc-100">Vault</h1>
          <span className="flex items-center gap-1 rounded-full bg-emerald-900/30 px-2 py-0.5 text-[10px] text-emerald-400">
            <ShieldCheck className="h-3 w-3" />
            Encrypted
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-600" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vault..."
              className="w-40 rounded-md border border-zinc-800 bg-zinc-900 py-1.5 pl-8 pr-3 text-xs text-zinc-300 placeholder-zinc-600 outline-none focus:border-zinc-700 sm:w-56"
            />
          </div>
          <button
            onClick={() => {
              setEditing(null);
              setFormName("");
              setFormUsername("");
              setFormPassword("");
              setFormUrl("");
              setFormNotes("");
              setFormTags("");
              setFormCategory("Websites");
              setShowNew(!showNew);
            }}
            className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
          <button
            onClick={handleLock}
            className="flex items-center gap-1.5 rounded-md border border-zinc-800 px-3 py-1.5 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <Lock className="h-3.5 w-3.5" />
            Lock
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setCategoryFilter("all")}
          className={cn(
            "rounded-full px-3 py-1 text-[11px] transition-colors",
            categoryFilter === "all"
              ? "bg-zinc-200 text-zinc-900"
              : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"
          )}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategoryFilter(cat.value)}
            className={cn(
              "rounded-full px-3 py-1 text-[11px] transition-colors",
              categoryFilter === cat.value
                ? "bg-zinc-200 text-zinc-900"
                : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"
            )}
          >
            {cat.value}
          </button>
        ))}
      </div>

      {/* New/Edit Form */}
      {(showNew || editing) && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <h2 className="mb-3 text-sm font-medium text-zinc-200">
            {editing ? "Edit Item" : "New Vault Item"}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Name *"
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
            />
            <select
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as VaultCategory)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.value}
                </option>
              ))}
            </select>
            <input
              value={formUsername}
              onChange={(e) => setFormUsername(e.target.value)}
              placeholder="Username"
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
            />
            <div className="flex gap-2">
              <input
                value={formPassword}
                onChange={(e) => setFormPassword(e.target.value)}
                placeholder="Password"
                type="text"
                className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
              />
              <button
                onClick={() => setFormPassword(generatePassword())}
                className="shrink-0 rounded-md border border-zinc-800 px-3 text-xs text-zinc-500 hover:text-zinc-300"
                title="Generate password"
              >
                <KeyRound className="h-4 w-4" />
              </button>
            </div>
            <input
              value={formUrl}
              onChange={(e) => setFormUrl(e.target.value)}
              placeholder="URL"
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
            />
            <input
              value={formTags}
              onChange={(e) => setFormTags(e.target.value)}
              placeholder="Tags (comma separated)"
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
            />
            <textarea
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Notes"
              rows={2}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700 sm:col-span-2"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              onClick={() => {
                setShowNew(false);
                setEditing(null);
              }}
              className="rounded-md border border-zinc-800 px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              onClick={editing ? handleUpdate : handleCreate}
              disabled={!formName.trim()}
              className="rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
            >
              {editing ? "Save" : "Add"}
            </button>
          </div>
        </div>
      )}

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-16 text-center">
          <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-zinc-700" />
          <p className="text-sm text-zinc-600">
            {search || categoryFilter !== "all"
              ? "No items match your filters"
              : "No vault items yet. Add your first credential!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const cat = CATEGORIES.find((c) => c.value === item.category);
            const CatIcon = cat?.icon || ShieldCheck;
            return (
              <div
                key={item.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 transition-colors hover:border-zinc-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <CatIcon className={cn("h-4 w-4 shrink-0", cat?.color)} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-200">{item.name}</p>
                      {item.url && (
                        <p className="truncate text-[11px] text-zinc-600">{item.url}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => handleCopy(item.username)}
                      className="rounded p-1 text-zinc-600 hover:text-zinc-300"
                      title="Copy username"
                    >
                      <UserRound className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleCopy(item.password)}
                      className="rounded p-1 text-zinc-600 hover:text-zinc-300"
                      title="Copy password"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setShowPassword((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="rounded p-1 text-zinc-600 hover:text-zinc-300"
                      title="Show/hide password"
                    >
                      {showPassword[item.id] ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-16 shrink-0 text-zinc-600">Username</span>
                    <span className="truncate text-zinc-400">{item.username || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-16 shrink-0 text-zinc-600">Password</span>
                    <span className="truncate font-mono text-zinc-400">
                      {showPassword[item.id] ? item.password : "••••••••••••"}
                    </span>
                  </div>
                </div>

                {item.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-zinc-800/60 pt-2">
                  <span className="text-[10px] text-zinc-700">
                    {item.lastAccessedAt
                      ? `Last accessed ${item.lastAccessedAt.toLocaleDateString()}`
                      : "Never accessed"}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditing(item);
                        setFormName(item.name);
                        setFormUsername(item.username);
                        setFormPassword(item.password);
                        setFormUrl(item.url);
                        setFormNotes(item.notes);
                        setFormCategory(item.category);
                        setFormTags(item.tags.join(", "));
                        setShowNew(false);
                      }}
                      className="rounded p-1 text-zinc-700 hover:text-zinc-300"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="rounded p-1 text-zinc-700 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}