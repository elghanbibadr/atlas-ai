"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  FileText,
  Filter,
  FolderOpen,
  Info,
  Loader2,
  MessagesSquare,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { api, timeAgo } from "@/lib/client-api";
import { formatBytes } from "@/lib/validation/documents";
import type { DocumentRecord } from "@/types";
import StatusBadge from "./StatusBadge";
import UploadDropzone from "./UploadDropzone";

type Sort = "newest" | "oldest" | "name";

export default function DocumentsView() {
  const [docs, setDocs] = useState<DocumentRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [toDelete, setToDelete] = useState<DocumentRecord[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [details, setDetails] = useState<DocumentRecord | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api<{ documents: DocumentRecord[] }>("/api/documents");
      setDocs(res.documents);
      setError(null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load your documents."
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Poll while anything is still being processed, so "Ready" appears as soon as the backend confirms it.
  const busy = docs?.some(
    (d) => d.status === "uploading" || d.status === "processing"
  );
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => void load(), 4000);
    return () => clearInterval(t);
  }, [busy, load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (docs ?? []).filter(
      (d) =>
        (status === "all" || d.status === status) &&
        (!q || d.file_name.toLowerCase().includes(q))
    );
    return list.sort((a, b) =>
      sort === "name"
        ? a.file_name.localeCompare(b.file_name)
        : sort === "oldest"
        ? +new Date(a.created_at) - +new Date(b.created_at)
        : +new Date(b.created_at) - +new Date(a.created_at)
    );
  }, [docs, query, status, sort]);

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const failed: string[] = [];
    for (const d of toDelete) {
      try {
        await api(`/api/documents/${d.id}`, { method: "DELETE" });
      } catch {
        failed.push(d.file_name);
      }
    }
    setDeleting(false);
    setToDelete(null);
    setSelected(new Set());
    setDetails(null);
    setError(
      failed.length
        ? `Couldn't delete: ${failed.join(", ")}. Please try again.`
        : null
    );
    await load();
  };

  const readySelected = [...selected].filter(
    (id) => docs?.find((d) => d.id === id)?.status === "ready"
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/90 shadow-2xs text-xs font-medium text-slate-600">
            <FolderOpen className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
            <span>Document Library</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
            My Documents
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            A document is ready to chat with only after it has been fully read
            and indexed.
          </p>
        </div>

        {busy && (
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            <span>Indexing files…</span>
          </div>
        )}
      </div>

      {/* Upload Dropzone */}
      <UploadDropzone onUploaded={() => void load()} />

      {/* Search, Filter & Sort Toolbar */}
      <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents by name…"
            aria-label="Search documents"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <Filter
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-8.5 pr-8 text-sm font-medium text-slate-700 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
            >
              <option value="all">All statuses</option>
              <option value="ready">Ready</option>
              <option value="processing">Processing</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="relative flex-1 sm:flex-initial">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-8.5 pr-8 text-sm font-medium text-slate-700 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 to-sky-50/90 px-4 py-3 text-sm shadow-2xs"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-950">
              <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden />
              {selected.size} selected
            </span>

            {readySelected.length > 0 && (
              <Link
                href={`/dashboard/chat?docs=${readySelected.join(",")}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all"
              >
                <MessagesSquare className="h-3.5 w-3.5" aria-hidden />
                <span>Chat with selected ({readySelected.length})</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() =>
                setToDelete(docs!.filter((d) => selected.has(d.id)))
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white hover:bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              <span>Delete</span>
            </button>

            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
              <span>Clear</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      {/* Document Cards Grid */}
      <div className="mt-5">
        {docs === null && !error ? (
          <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white py-14 text-sm font-medium text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" aria-hidden />
            <span>Loading your documents…</span>
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-2xs">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <FileText className="h-5 w-5" aria-hidden />
            </div>
            <p className="text-sm font-bold text-slate-900">
              {docs?.length
                ? "No documents match your filters"
                : "Your library is empty"}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {docs?.length
                ? "Try a different search or status."
                : "Upload your first PDF above to start asking questions."}
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {visible.map((d, idx) => {
              const isChecked = selected.has(d.id);
              return (
                <motion.li
                  key={d.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.24) }}
                  className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                    isChecked
                      ? "border-indigo-400 bg-indigo-50/30 shadow-[0_8px_24px_rgba(79,70,229,0.08)]"
                      : "border-slate-200/90 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:border-indigo-200 hover:shadow-[0_10px_28px_rgba(79,70,229,0.06)]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggle(d.id)}
                      aria-label={`Select ${d.file_name}`}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                      <FileText className="h-4 w-4" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setDetails(d)}
                        className="block max-w-full truncate text-left text-sm font-bold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
                        title={d.file_name}
                      >
                        {d.file_name}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatBytes(d.file_size)} · {timeAgo(d.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>

                  {d.status === "failed" && d.error_message && (
                    <p className="mt-3 rounded-xl bg-rose-50 border border-rose-200/80 px-3 py-2 text-xs font-medium text-rose-700">
                      {d.error_message}
                    </p>
                  )}

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {d.status === "ready" && (
                        <Link
                          href={`/dashboard/chat?docs=${d.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition-all"
                        >
                          <MessagesSquare className="h-3.5 w-3.5" aria-hidden />
                          <span>Chat</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => setDetails(d)}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
                      >
                        <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                        <span>Details</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setToDelete([d])}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      <span>Delete</span>
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {toDelete && (
        <Modal
          title={
            toDelete.length > 1
              ? `Delete ${toDelete.length} documents?`
              : "Delete this document?"
          }
          onClose={() => !deleting && setToDelete(null)}
        >
          <p className="text-sm text-slate-600 leading-relaxed">
            This permanently removes the file and its indexed content. Past
            conversations stay, but the assistant can no longer use{" "}
            {toDelete.length > 1 ? "these documents" : "this document"}.
          </p>
          <div className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setToDelete(null)}
              disabled={deleting}
              className="rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void confirmDelete()}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{deleting ? "Deleting…" : "Delete"}</span>
            </button>
          </div>
        </Modal>
      )}

      {/* Details Modal */}
      {details && (
        <Modal title="Document details" onClose={() => setDetails(null)}>
          <dl className="divide-y divide-slate-100 text-sm">
            {[
              ["File name", details.file_name],
              ["Size", formatBytes(details.file_size)],
              ["Uploaded", new Date(details.created_at).toLocaleString()],
              [
                "Pages",
                details.page_count ? String(details.page_count) : "Not available",
              ],
              [
                "Indexed passages",
                details.chunk_count
                  ? String(details.chunk_count)
                  : "Not available",
              ],
              [
                "Processed",
                details.processed_at
                  ? new Date(details.processed_at).toLocaleString()
                  : "Not yet",
              ],
              ["Document ID", details.id],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-start justify-between gap-4 py-2.5"
              >
                <dt className="text-slate-500 font-medium">{k}</dt>
                <dd className="break-all text-right font-semibold text-slate-900">
                  {v}
                </dd>
              </div>
            ))}
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500 font-medium">Status</dt>
              <dd>
                <StatusBadge status={details.status} />
              </dd>
            </div>
          </dl>
          {details.error_message && (
            <p className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
              {details.error_message}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}