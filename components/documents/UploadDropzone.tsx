"use client";

import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, RotateCcw, UploadCloud } from "lucide-react";
import { formatBytes, hasPdfSignature, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/validation/documents";

interface Item { key: string; file: File; progress: number; state: "uploading" | "done" | "error"; message?: string }

function send(file: File, onProgress: (p: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/documents/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      if (xhr.status === 401) { window.location.href = "/login"; return; }
      let msg = "The upload failed. Please try again.";
      try { msg = JSON.parse(xhr.responseText)?.error?.message ?? msg; } catch { /* keep default */ }
      reject(new Error(msg));
    };
    xhr.onerror = () => reject(new Error("Can't reach the server. Check your connection and try again."));
    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}

export default function UploadDropzone({ onUploaded }: { onUploaded: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const patch = (key: string, p: Partial<Item>) => setItems((prev) => prev.map((i) => (i.key === key ? { ...i, ...p } : i)));

  const upload = async (item: Item) => {
    patch(item.key, { state: "uploading", progress: 0, message: undefined });
    try {
      await send(item.file, (progress) => patch(item.key, { progress }));
      patch(item.key, { state: "done", progress: 100 });
      onUploaded();
      setTimeout(() => setItems((prev) => prev.filter((i) => i.key !== item.key)), 2500);
    } catch (err) {
      patch(item.key, { state: "error", message: err instanceof Error ? err.message : "The upload failed." });
    }
  };

  const addFiles = async (list: FileList | null) => {
    if (!list) return;
    for (const file of Array.from(list)) {
      const key = `${file.name}-${file.size}-${Date.now()}-${Math.random()}`;
      let problem: string | undefined;
      if (!file.name.toLowerCase().endsWith(".pdf")) problem = "Only PDF files are supported.";
      else if (file.size === 0) problem = "This file is empty.";
      else if (file.size > MAX_UPLOAD_BYTES) problem = `Files can be up to ${MAX_UPLOAD_MB} MB.`;
      else if (!hasPdfSignature(new Uint8Array(await file.slice(0, 8).arrayBuffer()))) problem = "This doesn't look like a valid PDF.";

      const item: Item = { key, file, progress: 0, state: problem ? "error" : "uploading", message: problem };
      setItems((prev) => [...prev, item]);
      if (!problem) void upload(item);
    }
    if (input.current) input.current.value = "";
  };

  return (
    <section id="upload" aria-label="Upload documents">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); void addFiles(e.dataTransfer.files); }}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${dragging ? "border-sky-500 bg-sky-100" : "border-sky-300 bg-white"}`}
      >
        <UploadCloud className="mx-auto h-9 w-9 text-navy-600" aria-hidden />
        <p className="mt-3 font-semibold">Drag and drop PDFs here</p>
        <p className="mt-1 text-sm text-navy-700">or</p>
        <button onClick={() => input.current?.click()} className="mt-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800">Browse files</button>
        <input ref={input} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(e) => void addFiles(e.target.files)} aria-label="Choose PDF files" />
        <p className="mt-3 text-xs text-navy-700/70">PDF only, up to {MAX_UPLOAD_MB} MB each. Scanned PDFs without selectable text can&rsquo;t be read.</p>
      </div>

      {items.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {items.map((i) => (
            <li key={i.key} className="rounded-lg border border-sky-200 bg-white px-4 py-3">
              <div className="flex items-center gap-3">
                <FileText className="h-4 w-4 shrink-0 text-navy-600" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm">{i.file.name} <span className="text-navy-700/60">({formatBytes(i.file.size)})</span></span>
                {i.state === "done" && <span className="flex items-center gap-1 text-xs text-emerald-700"><CheckCircle2 className="h-4 w-4" aria-hidden /> Uploaded, now processing</span>}
                {i.state === "uploading" && <span className="text-xs text-navy-700">{i.progress}%</span>}
                {i.state === "error" && i.file.size > 0 && i.file.size <= MAX_UPLOAD_BYTES && i.file.name.toLowerCase().endsWith(".pdf") && (
                  <button onClick={() => void upload(i)} className="flex items-center gap-1 text-xs font-semibold text-navy-800 hover:underline"><RotateCcw className="h-3.5 w-3.5" aria-hidden /> Retry</button>
                )}
              </div>
              {i.state === "uploading" && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sky-100"><div className="h-full bg-navy-700 transition-all" style={{ width: `${i.progress}%` }} /></div>}
              {i.state === "error" && <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700"><AlertCircle className="h-4 w-4" aria-hidden /> {i.message}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
