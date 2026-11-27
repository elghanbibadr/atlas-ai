"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, MessagesSquare, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { api, timeAgo } from "@/lib/client-api";
import type { ConversationRecord } from "@/types";

export default function HistoryView() {
  const [items, setItems] = useState<ConversationRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState<ConversationRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try { setItems((await api<{ conversations: ConversationRecord[] }>("/api/conversations")).conversations); setError(null); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load conversations."); }
  };
  useEffect(() => { void load(); }, []);

  const remove = async () => {
    if (!target) return;
    setBusy(true);
    try { await api(`/api/conversations/${target.id}`, { method: "DELETE" }); setTarget(null); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not delete."); setTarget(null); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
      <h1 className="font-serif text-3xl sm:text-4xl">Chat History</h1>
      <p className="mt-1 mb-6 text-navy-700">Pick up an earlier conversation where you left off.</p>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {items === null && !error ? (
        <p className="flex items-center gap-2 text-navy-700"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading…</p>
      ) : items?.length === 0 ? (
        <div className="rounded-xl border border-dashed border-sky-300 bg-white p-10 text-center">
          <p className="font-medium">No conversations yet</p>
          <Link href="/dashboard/chat" className={`${buttonVariants({ size: "sm" })} mt-4`}>Start a chat</Link>
        </div>
      ) : (
        <ul className="divide-y divide-sky-100 rounded-xl border border-sky-200 bg-white">
          {items?.map((c) => (
            <li key={c.id} className="flex items-center gap-2 pr-2">
              <Link href={`/dashboard/chat?c=${c.id}`} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 hover:bg-sky-50">
                <MessagesSquare className="h-4 w-4 shrink-0 text-navy-600" aria-hidden />
                <span className="truncate text-sm font-medium">{c.title}</span>
                <span className="ml-auto shrink-0 text-xs text-navy-700/70">{timeAgo(c.updated_at)}</span>
              </Link>
              <button onClick={() => setTarget(c)} aria-label={`Delete conversation: ${c.title}`} className="rounded-md p-2 text-navy-700 hover:bg-sky-100"><Trash2 className="h-4 w-4" aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
      {target && (
        <Modal title="Delete this conversation?" onClose={() => !busy && setTarget(null)}>
          <p className="text-sm text-navy-700">&ldquo;{target.title}&rdquo; and all its messages will be permanently deleted.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTarget(null)} disabled={busy}>Cancel</Button>
            <Button onClick={() => void remove()} disabled={busy} className="bg-red-700 hover:bg-red-800">{busy ? "Deleting…" : "Delete"}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
