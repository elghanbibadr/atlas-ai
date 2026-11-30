"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/documents", label: "My Documents", icon: FileText },
  { href: "/dashboard/chat", label: "Chat", icon: MessagesSquare },
  { href: "/dashboard/history", label: "Chat History", icon: History },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-600 selection:text-white">
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-xs md:hidden"
            onClick={() => setOpen(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/90 bg-white transition-transform duration-300 ease-out md:static md:translate-x-0 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:rotate-6 transition-transform">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight text-slate-900 text-base">
              askora <span className="text-indigo-600">AI</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors md:hidden cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Dashboard" className="flex-1 space-y-1 px-3 py-4">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/dashboard"
                ? pathname === href
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-indigo-50 text-indigo-700 font-semibold shadow-2xs border border-indigo-200/70"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      active
                        ? "text-indigo-600"
                        : "text-slate-400 group-hover:text-indigo-600"
                    }`}
                    aria-hidden
                  />
                  {label}
                </span>
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Quick Workspace Tip Card */}
        <div className="mx-3 mb-3 rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 border border-indigo-100 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Source-backed chat</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
            Every answer cites the exact file and page from your library.
          </p>
        </div>

        {/* User Footer */}
        <div className="border-t border-slate-200/80 bg-slate-50/60 p-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 shrink-0 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center border border-indigo-200">
              {email ? email[0].toUpperCase() : "U"}
            </div>
            <p
              className="truncate text-xs font-medium text-slate-700"
              title={email}
            >
              {email}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Subtle Top Aurora */}
        <div className="pointer-events-none absolute top-0 inset-x-0 h-48 bg-gradient-to-b from-indigo-100/45 via-sky-50/25 to-transparent" />

        {/* Mobile Top Bar */}
        <header className="relative z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 py-3 md:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="rounded-xl p-2 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
            <Link href="/dashboard" className="inline-flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold tracking-tight text-slate-900 text-sm">
                askora <span className="text-indigo-600">AI</span>
              </span>
            </Link>
          </div>
        </header>

        <main className="relative z-10 min-h-0 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}