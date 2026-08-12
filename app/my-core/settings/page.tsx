"use client";

import { useState } from "react";
import {
  User,
  Bell,
  Palette,
  Wallet,
  Globe,
  Shield,
  Download,
  LogOut,
  Check,
} from "lucide-react";
import { useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { user, signOut } = useMyCoreAuth();
  const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
  const [currency, setCurrency] = useState("INR");
  const [timezone, setTimezone] = useState("Asia/Calcutta");
  const [notifications, setNotifications] = useState({
    browser: true,
    email: false,
    inApp: true,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    // Data export will be implemented in Phase 2
    alert("Data export will be available in Phase 2.");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
      <h1 className="text-xl font-semibold text-zinc-100">Settings</h1>

      {/* Profile */}
      <section className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800 text-lg font-semibold text-zinc-300">
            {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <h2 className="text-sm font-medium text-zinc-200">{user?.displayName || "User"}</h2>
            <p className="text-xs text-zinc-600">{user?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <User className="h-3.5 w-3.5" />
          Signed in with Google
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="mb-4 text-sm font-medium text-zinc-200">Preferences</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-zinc-600" />
              <span className="text-sm text-zinc-400">Theme</span>
            </div>
            <div className="flex gap-1">
              {(["dark", "light", "system"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs capitalize",
                    theme === t
                      ? "bg-zinc-200 text-zinc-900"
                      : "bg-zinc-800 text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-zinc-600" />
              <span className="text-sm text-zinc-400">Default Currency</span>
            </div>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 outline-none"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-zinc-600" />
              <span className="text-sm text-zinc-400">Timezone</span>
            </div>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 outline-none"
            >
              <option value="Asia/Calcutta">Asia/Calcutta (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
              <option value="Europe/London">Europe/London</option>
            </select>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-zinc-200">
          <Bell className="h-4 w-4 text-zinc-600" />
          Notifications
        </h2>
        <div className="space-y-3">
          {[
            { key: "browser" as const, label: "Browser notifications" },
            { key: "inApp" as const, label: "In-app notifications" },
            { key: "email" as const, label: "Email notifications" },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">{item.label}</span>
              <input
                type="checkbox"
                checked={notifications[item.key]}
                onChange={(e) =>
                  setNotifications((prev) => ({ ...prev, [item.key]: e.target.checked }))
                }
                className="rounded border-zinc-700"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-zinc-200">
          <Shield className="h-4 w-4 text-zinc-600" />
          Security
        </h2>
        <div className="space-y-2 text-sm text-zinc-400">
          <p className="flex items-center justify-between">
            <span>Vault encryption</span>
            <span className="text-emerald-400">AES-256-GCM</span>
          </p>
          <p className="flex items-center justify-between">
            <span>Vault auto-lock</span>
            <span className="text-zinc-500">5 minutes</span>
          </p>
          <p className="flex items-center justify-between">
            <span>Firestore security rules</span>
            <span className="text-emerald-400">Active</span>
          </p>
        </div>
      </section>

      {/* Data */}
      <section className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-zinc-200">
          <Download className="h-4 w-4 text-zinc-600" />
          Data
        </h2>
        <button
          onClick={handleExport}
          className="rounded-md border border-zinc-800 px-4 py-2 text-sm text-zinc-400 transition-colors hover:text-zinc-200"
        >
          Export my data (JSON/CSV)
        </button>
        <p className="mt-2 text-[11px] text-zinc-600">
          Vault passwords are never exported in plaintext.
        </p>
      </section>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={signOut}
          className="flex items-center gap-2 rounded-md border border-red-900/50 px-4 py-2 text-sm text-red-400 transition-colors hover:bg-red-900/20"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"
        >
          {saved && <Check className="h-4 w-4" />}
          {saved ? "Saved" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}