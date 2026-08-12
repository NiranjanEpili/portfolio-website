"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  SquareCheck,
  Bell,
  FolderKanban,
  Target,
  Wallet,
  Lightbulb,
  Users,
  FileText,
  FolderOpen,
  ShieldCheck,
  Timer,
  BarChart3,
  Settings,
  Lock,
  LogOut,
  Command,
  Menu as MenuIcon,
  X,
  Plus,
} from "lucide-react";
import { MyCoreAuthProvider, useMyCoreAuth } from "@/lib/my-core/auth/AuthContext";
import { QuickCapture } from "@/components/my-core/QuickCapture";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/my-core", label: "Dashboard", icon: LayoutDashboard },
  { href: "/my-core/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/my-core/tasks", label: "Tasks", icon: SquareCheck },
  { href: "/my-core/reminders", label: "Reminders", icon: Bell },
  { href: "/my-core/projects", label: "Projects", icon: FolderKanban },
  { href: "/my-core/goals", label: "Goals", icon: Target },
  { href: "/my-core/money", label: "Money", icon: Wallet },
  { href: "/my-core/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/my-core/clients", label: "Clients", icon: Users },
  { href: "/my-core/notes", label: "Notes", icon: FileText },
  { href: "/my-core/documents", label: "Documents", icon: FolderOpen },
  { href: "/my-core/vault", label: "Vault", icon: ShieldCheck },
  { href: "/my-core/focus", label: "Focus", icon: Timer },
  { href: "/my-core/analytics", label: "Analytics", icon: BarChart3 },
];

const MOBILE_NAV = [
  { href: "/my-core", label: "Home", icon: LayoutDashboard },
  { href: "/my-core/tasks", label: "Tasks", icon: SquareCheck },
  { href: "/my-core/money", label: "Money", icon: Wallet },
  { href: "/my-core/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/my-core/vault", label: "Vault", icon: ShieldCheck },
];

function ShellContent({ children }: { children: React.ReactNode }) {
  const { user, loading, authorized, signInWithGoogle, signOut } = useMyCoreAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Ctrl+K to open quick capture
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickCaptureOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
          <p className="text-sm text-zinc-500">Loading My Core...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="w-full max-w-md px-6">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold text-zinc-100">My Core</h1>
            <p className="mt-2 text-sm text-zinc-500">Your private command center</p>
          </div>
          {signInError && (
            <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">
              {signInError}
            </div>
          )}
          <button
            onClick={async () => {
              setSignInError(null);
              setSigningIn(true);
              try {
                await signInWithGoogle();
              } catch (error: any) {
                setSignInError(error?.message || "Sign in failed. Please try again.");
              } finally {
                setSigningIn(false);
              }
            }}
            disabled={signingIn}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            {signingIn ? "Signing in..." : "Sign in with Google"}
          </button>
          <p className="mt-4 text-center text-xs text-zinc-600">
            Only authorized accounts can access My Core.
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="w-full max-w-md px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
            <Lock className="h-8 w-8 text-red-400" />
          </div>
          <h1 className="text-xl font-semibold text-zinc-100">Access Denied</h1>
          <p className="mt-3 text-sm text-zinc-500">
            This account is not authorized to access My Core. If you believe this is a mistake,
            contact the system owner.
          </p>
          <button
            onClick={signOut}
            className="mt-6 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a] text-zinc-200">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-zinc-800/60 bg-[#0d0d0d] lg:flex">
        <div className="flex h-14 items-center gap-2 border-b border-zinc-800/60 px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-800">
            <Command className="h-4 w-4 text-zinc-300" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">My Core</span>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-[13px] transition-colors",
                  active
                    ? "bg-zinc-800/80 text-zinc-100"
                    : "text-zinc-500 hover:bg-zinc-800/40 hover:text-zinc-300"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800/60 p-2">
          <Link
            href="/my-core/settings"
            className={cn(
              "mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-[13px] transition-colors",
              pathname === "/my-core/settings"
                ? "bg-zinc-800/80 text-zinc-100"
                : "text-zinc-500 hover:bg-zinc-800/40 hover:text-zinc-300"
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            Settings
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-[13px] text-zinc-500 transition-colors hover:bg-zinc-800/40 hover:text-zinc-300"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-64 bg-[#0d0d0d] p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-100">My Core</span>
              <button onClick={() => setSidebarOpen(false)} className="text-zinc-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-[13px]",
                      active ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:bg-zinc-800/40"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-800/60 px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-zinc-500 hover:text-zinc-300 lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => setQuickCaptureOpen(true)}
              className="hidden items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-500 transition-colors hover:border-zinc-700 hover:text-zinc-300 sm:flex"
            >
              <Plus className="h-3.5 w-3.5" />
              Quick Capture
              <kbd className="ml-2 rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                Ctrl K
              </kbd>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-300">
              {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">{children}</main>

        {/* Mobile Bottom Nav */}
        <nav className="flex shrink-0 items-center justify-around border-t border-zinc-800/60 bg-[#0d0d0d] px-2 py-1.5 lg:hidden">
          {MOBILE_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-md px-3 py-1.5 text-[10px]",
                  active ? "text-zinc-100" : "text-zinc-600"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <QuickCapture open={quickCaptureOpen} onOpenChange={setQuickCaptureOpen} />
    </div>
  );
}

export default function MyCoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <MyCoreAuthProvider>
      <ShellContent>{children}</ShellContent>
    </MyCoreAuthProvider>
  );
}