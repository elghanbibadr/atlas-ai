"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  History,
  Info,
  Loader2,
  MessagesSquare,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { api, timeAgo } from "@/lib/client-api";
import type { ConversationRecord } from "@/types";

export default function HistoryView() {
  const [items, setItems] = useState<ConversationRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState<ConversationRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      setItems(
        (await api<{ conversations: ConversationRecord[] }>("/api/conversations"))
          .conversations
      );
      setError(null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load conversations."
      );
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const remove = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await api(`/api/conversations/${target.id}`, { method: "DELETE" });
      setTarget(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete.");
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Page Header */}
      <div className="mb-6 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/90 px-3 py-1 text-xs font-medium text-slate-600 shadow-2xs">
          <History className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
          <span>Saved Threads</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
          Chat History
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Pick up an earlier conversation where you left off.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      {/* Loading / Empty / List */}
      {items === null && !error ? (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white py-14 text-sm font-medium text-slate-600 shadow-2xs">
          <Loader2
            className="h-4 w-4 animate-spin text-indigo-600"
            aria-hidden
          />
          <span>Loading…</span>
        </div>
      ) : items?.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-2xs">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <MessagesSquare className="h-5 w-5" aria-hidden />
          </div>
          <p className="text-sm font-bold text-slate-900">
            No conversations yet
          </p>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Start a new thread to ask questions grounded in your uploaded PDFs.
          </p>
          <Link
            href="/dashboard/chat"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.24)] transition-all"
          >
            <span>Start a chat</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.03)] overflow-hidden">
          {items?.map((c, idx) => (
            <motion.li
              key={c.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.24) }}
              className="group flex items-center gap-2 pr-3 hover:bg-indigo-50/40 transition-colors"
            >
              <Link
                href={`/dashboard/chat?c=${c.id}`}
                className="flex min-w-0 flex-1 items-center gap-3.5 px-4 py-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <MessagesSquare className="h-4 w-4" aria-hidden />
                </span>
                <span className="truncate text-sm font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors">
                  {c.title}
                </span>
                <span className="ml-auto shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                  {timeAgo(c.updated_at)}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setTarget(c)}
                aria-label={`Delete conversation: ${c.title}`}
                className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </motion.li>
          ))}
        </ul>
      )}

      {/* Delete Confirmation Modal */}
      {target && (
        <Modal
          title="Delete this conversation?"
          onClose={() => !busy && setTarget(null)}
        >
          <p className="text-sm text-slate-600 leading-relaxed">
            &ldquo;{target.title}&rdquo; and all its messages will be
            permanently deleted.
          </p>
          <div className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setTarget(null)}
              disabled={busy}
              className="rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void remove()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{busy ? "Deleting…" : "Delete"}</span>
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}