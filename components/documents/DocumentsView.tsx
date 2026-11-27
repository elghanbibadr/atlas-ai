"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FileText, Loader2, MessagesSquare, Search, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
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
      setError(e instanceof Error ? e.message : "Could not load your documents.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  // Poll while anything is still being processed, so "Ready" appears as soon as the backend confirms it.
  const busy = docs?.some((d) => d.status === "uploading" || d.status === "processing");
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => void load(), 4000);
    return () => clearInterval(t);
  }, [busy, load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (docs ?? []).filter((d) => (status === "all" || d.status === status) && (!q || d.file_name.toLowerCase().includes(q)));
    return list.sort((a, b) =>
      sort === "name" ? a.file_name.localeCompare(b.file_name)
      : sort === "oldest" ? +new Date(a.created_at) - +new Date(b.created_at)
      : +new Date(b.created_at) - +new Date(a.created_at));
  }, [docs, query, status, sort]);

  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const failed: string[] = [];
    for (const d of toDelete) {
      try { await api(`/api/documents/${d.id}`, { method: "DELETE" }); } catch { failed.push(d.file_name); }
    }
    setDeleting(false);
    setToDelete(null);
    setSelected(new Set());
    setDetails(null);
    setError(failed.length ? `Couldn't delete: ${failed.join(", ")}. Please try again.` : null);
    await load();
  };

  const readySelected = [...selected].filter((id) => docs?.find((d) => d.id === id)?.status === "ready");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="font-serif text-3xl sm:text-4xl">My Documents</h1>
      <p className="mt-1 mb-6 text-navy-700">A document is ready to chat with only after it has been fully read and indexed.</p>

      <UploadDropzone onUploaded={() => void load()} />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-700/60" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search documents" aria-label="Search documents"
            className="h-10 w-full rounded-lg border border-sky-300 bg-white pl-9 pr-3 text-sm" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="h-10 rounded-lg border border-sky-300 bg-white px-3 text-sm">
          <option value="all">All statuses</option><option value="ready">Ready</option><option value="processing">Processing</option><option value="failed">Failed</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort" className="h-10 rounded-lg border border-sky-300 bg-white px-3 text-sm">
          <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name</option>
        </select>
      </div>

      {selected.size > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-sky-100 px-4 py-2.5 text-sm">
          <span className="font-medium">{selected.size} selected</span>
          {readySelected.length > 0 && <Link href={`/dashboard/chat?docs=${readySelected.join(",")}`} className={buttonVariants({ size: "sm" })}><MessagesSquare className="h-4 w-4" aria-hidden /> Chat with selected</Link>}
          <Button size="sm" variant="outline" onClick={() => setToDelete(docs!.filter((d) => selected.has(d.id)))}><Trash2 className="h-4 w-4" aria-hidden /> Delete</Button>
          <button onClick={() => setSelected(new Set())} className="ml-auto text-navy-700 hover:underline">Clear</button>
        </div>
      )}

      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="mt-4">
        {docs === null && !error ? (
          <p className="flex items-center gap-2 py-10 text-navy-700"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading your documents…</p>
        ) : visible.length === 0 ? (
          <div className="rounded-xl border border-dashed border-sky-300 bg-white p-10 text-center">
            <p className="font-medium">{docs?.length ? "No documents match your filters" : "Your library is empty"}</p>
            <p className="mt-1 text-sm text-navy-700">{docs?.length ? "Try a different search or status." : "Upload your first PDF above to start asking questions."}</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {visible.map((d) => (
              <li key={d.id} className="rounded-xl border border-sky-200 bg-white p-4">
                <div className="flex items-start gap-3">
                  <input type="checkbox" checked={selected.has(d.id)} onChange={() => toggle(d.id)} aria-label={`Select ${d.file_name}`} className="mt-1 h-4 w-4" />
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-navy-600" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <button onClick={() => setDetails(d)} className="block max-w-full truncate text-left font-semibold hover:underline" title={d.file_name}>{d.file_name}</button>
                    <p className="mt-0.5 text-xs text-navy-700">{formatBytes(d.file_size)} · {timeAgo(d.created_at)}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                {d.status === "failed" && d.error_message && <p className="mt-2 text-sm text-red-700">{d.error_message}</p>}
                <div className="mt-3 flex gap-2">
                  {d.status === "ready" && <Link href={`/dashboard/chat?docs=${d.id}`} className={buttonVariants({ size: "sm" })}><MessagesSquare className="h-4 w-4" aria-hidden /> Chat</Link>}
                  <Button size="sm" variant="outline" onClick={() => setToDelete([d])}><Trash2 className="h-4 w-4" aria-hidden /> Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {toDelete && (
        <Modal title={toDelete.length > 1 ? `Delete ${toDelete.length} documents?` : "Delete this document?"} onClose={() => !deleting && setToDelete(null)}>
          <p className="text-sm text-navy-700">This permanently removes the file and its indexed content. Past conversations stay, but the assistant can no longer use {toDelete.length > 1 ? "these documents" : "this document"}.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setToDelete(null)} disabled={deleting}>Cancel</Button>
            <Button onClick={() => void confirmDelete()} disabled={deleting} className="bg-red-700 hover:bg-red-800">{deleting ? "Deleting…" : "Delete"}</Button>
          </div>
        </Modal>
      )}

      {details && (
        <Modal title="Document details" onClose={() => setDetails(null)}>
          <dl className="space-y-3 text-sm">
            {[
              ["File name", details.file_name], ["Size", formatBytes(details.file_size)],
              ["Uploaded", new Date(details.created_at).toLocaleString()],
              ["Pages", details.page_count ? String(details.page_count) : "Not available"],
              ["Indexed passages", details.chunk_count ? String(details.chunk_count) : "Not available"],
              ["Processed", details.processed_at ? new Date(details.processed_at).toLocaleString() : "Not yet"],
              ["Document ID", details.id],
            ].map(([k, v]) => (<div key={k} className="flex justify-between gap-4"><dt className="text-navy-700">{k}</dt><dd className="break-all text-right font-medium">{v}</dd></div>))}
            <div className="flex items-center justify-between"><dt className="text-navy-700">Status</dt><dd><StatusBadge status={details.status} /></dd></div>
          </dl>
          {details.error_message && <p className="mt-3 text-sm text-red-700">{details.error_message}</p>}
        </Modal>
      )}
    </div>
  );
}
