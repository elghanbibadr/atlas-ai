"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, History, LayoutDashboard, LogOut, Menu, MessagesSquare, Settings, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/documents", label: "My Documents", icon: FileText },
  { href: "/dashboard/chat", label: "Chat", icon: MessagesSquare },
  { href: "/dashboard/history", label: "Chat History", icon: History },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-paper">
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 md:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 transition-transform md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-5 py-5">
          <Logo inverse />
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-md p-1.5 text-sky-200 hover:bg-white/10 md:hidden"><X className="h-5 w-5" aria-hidden /></button>
        </div>
        <nav aria-label="Dashboard" className="flex-1 space-y-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-white/15 text-white" : "text-sky-200 hover:bg-white/10 hover:text-white"}`}>
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm text-white" title={email}>{email}</p>
          <button onClick={logout} className="mt-2 flex items-center gap-2 text-sm text-sky-200 hover:text-white"><LogOut className="h-4 w-4" aria-hidden /> Log out</button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-sky-100 bg-white px-4 py-3 md:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-md p-2 hover:bg-sky-100"><Menu className="h-5 w-5" aria-hidden /></button>
          <Logo />
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
