import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  FolderOpen,
  MessagesSquare,
  Sparkles,
  Upload,
} from "lucide-react";
import StatusBadge from "@/components/documents/StatusBadge";
import { timeAgo } from "@/lib/client-api";
import { createClient } from "@/lib/supabase/server";
import type { DocStatus } from "@/types";

export default async function Overview() {
  const supabase = createClient();
  const [docs, ready, convs, recentDocs, recentConvs] = await Promise.all([
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .eq("status", "ready"),
    supabase.from("conversations").select("id", { count: "exact", head: true }),
    supabase
      .from("documents")
      .select("id,file_name,status,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("conversations")
      .select("id,title,updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  const stats = [
    {
      label: "Total documents",
      value: docs.count ?? 0,
      icon: FolderOpen,
      accent: "bg-indigo-50 text-indigo-600 border-indigo-100",
    },
    {
      label: "Documents processed",
      value: ready.count ?? 0,
      icon: CheckCircle2,
      accent: "bg-sky-50 text-sky-600 border-sky-100",
    },
    {
      label: "Conversations",
      value: convs.count ?? 0,
      icon: MessagesSquare,
      accent: "bg-indigo-50 text-indigo-600 border-indigo-100",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Top Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/90 shadow-2xs text-xs font-medium text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
            <span>Workspace Overview</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
            Welcome back!
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Your knowledge workspace is ready.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/chat"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition-all"
          >
            <MessagesSquare className="h-4 w-4 text-indigo-600" aria-hidden />
            <span>Open Chat</span>
          </Link>
          <Link
            href="/dashboard/documents"
            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(79,70,229,0.25)] hover:-translate-y-0.5 transition-all"
          >
            <Upload className="h-4 w-4" aria-hidden />
            <span>Upload documents</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:border-indigo-200 transition-colors"
            >
              <div className="flex items-center justify-between">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {s.label}
                </dt>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${s.accent}`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </div>
              </div>
              <dd className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
                {s.value}
              </dd>
            </div>
          );
        })}
      </dl>

      {/* Recent Activity Sections */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* Recent Documents */}
        <section aria-labelledby="recent-docs" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="recent-docs"
              className="text-sm font-bold uppercase tracking-wider text-slate-700"
            >
              Recent documents
            </h2>
            <Link
              href="/dashboard/documents"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          {recentDocs.data?.length ? (
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.03)] overflow-hidden">
              {recentDocs.data.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/80 transition-colors"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <FileText className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="truncate text-sm font-medium text-slate-800">
                      {d.file_name}
                    </span>
                  </span>
                  <StatusBadge status={d.status as DocStatus} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <FileText className="h-5 w-5" aria-hidden />
              </div>
              <p className="text-sm font-bold text-slate-900">
                No documents yet
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Upload a PDF and it will appear here once it is ready to chat
                with.
              </p>
            </div>
          )}
        </section>

        {/* Recent Conversations */}
        <section aria-labelledby="recent-chats" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="recent-chats"
              className="text-sm font-bold uppercase tracking-wider text-slate-700"
            >
              Recent conversations
            </h2>
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              <span>All chats</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          {recentConvs.data?.length ? (
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.03)] overflow-hidden">
              {recentConvs.data.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/dashboard/chat?c=${c.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-indigo-50/50 transition-colors group"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                        <MessagesSquare className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="truncate text-sm font-medium text-slate-800 group-hover:text-indigo-700 transition-colors">
                        {c.title}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                      {timeAgo(c.updated_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                <MessagesSquare className="h-5 w-5" aria-hidden />
              </div>
              <p className="text-sm font-bold text-slate-900">
                No conversations yet
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Once a document is ready, ask it a question.
              </p>
              <Link
                href="/dashboard/chat"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 px-4 py-2 text-xs font-semibold text-indigo-700 transition-colors"
              >
                <span>Start a chat</span>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}