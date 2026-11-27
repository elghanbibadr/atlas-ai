import Link from "next/link";
import { FileText, MessagesSquare, Upload } from "lucide-react";
import StatusBadge from "@/components/documents/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { timeAgo } from "@/lib/client-api";
import { createClient } from "@/lib/supabase/server";
import type { DocStatus } from "@/types";

export default async function Overview() {
  const supabase = createClient();
  const [docs, ready, convs, recentDocs, recentConvs] = await Promise.all([
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase.from("documents").select("id", { count: "exact", head: true }).eq("status", "ready"),
    supabase.from("conversations").select("id", { count: "exact", head: true }),
    supabase.from("documents").select("id,file_name,status,created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("conversations").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(5),
  ]);
  const stats = [
    { label: "Total documents", value: docs.count ?? 0 },
    { label: "Documents processed", value: ready.count ?? 0 },
    { label: "Conversations", value: convs.count ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl">Welcome back!</h1>
          <p className="mt-1 text-navy-700">Your knowledge workspace is ready.</p>
        </div>
        <Link href="/dashboard/documents" className={buttonVariants({ size: "lg" })}><Upload className="h-4 w-4" aria-hidden /> Upload documents</Link>
      </div>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-sky-200 bg-white p-5">
            <dt className="text-sm text-navy-700">{s.label}</dt>
            <dd className="mt-1 font-serif text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="recent-docs">
          <h2 id="recent-docs" className="mb-3 font-semibold">Recent documents</h2>
          {recentDocs.data?.length ? (
            <ul className="divide-y divide-sky-100 rounded-xl border border-sky-200 bg-white">
              {recentDocs.data.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="flex min-w-0 items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-navy-600" aria-hidden /><span className="truncate text-sm">{d.file_name}</span></span>
                  <StatusBadge status={d.status as DocStatus} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-sky-300 bg-white p-8 text-center">
              <p className="font-medium">No documents yet</p>
              <p className="mt-1 text-sm text-navy-700">Upload a PDF and it will appear here once it is ready to chat with.</p>
            </div>
          )}
        </section>

        <section aria-labelledby="recent-chats">
          <h2 id="recent-chats" className="mb-3 font-semibold">Recent conversations</h2>
          {recentConvs.data?.length ? (
            <ul className="divide-y divide-sky-100 rounded-xl border border-sky-200 bg-white">
              {recentConvs.data.map((c) => (
                <li key={c.id}>
                  <Link href={`/dashboard/chat?c=${c.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-sky-50">
                    <span className="flex min-w-0 items-center gap-2"><MessagesSquare className="h-4 w-4 shrink-0 text-navy-600" aria-hidden /><span className="truncate text-sm">{c.title}</span></span>
                    <span className="shrink-0 text-xs text-navy-700/70">{timeAgo(c.updated_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-sky-300 bg-white p-8 text-center">
              <p className="font-medium">No conversations yet</p>
              <p className="mt-1 text-sm text-navy-700">Once a document is ready, ask it a question.</p>
              <Link href="/dashboard/chat" className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-4`}>Start a chat</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
