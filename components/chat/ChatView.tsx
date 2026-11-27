"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Check, ChevronDown, Copy, FileText, GraduationCap, History, Loader2, RotateCcw, SquarePen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/client-api";
import type { ChatMessage, ConversationRecord, DocumentRecord } from "@/types";

const SUGGESTIONS = [
  "Summarize this document.", "What are the most important points?", "Explain this topic simply.",
  "Find important dates and deadlines.", "Compare information across my documents.",
];
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export default function ChatView() {
  const params = useSearchParams();
  const [docs, setDocs] = useState<DocumentRecord[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showList, setShowList] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const refreshConversations = useCallback(async () => {
    try { setConversations((await api<{ conversations: ConversationRecord[] }>("/api/conversations")).conversations); } catch { /* sidebar list is non-critical */ }
  }, []);

  const openConversation = useCallback(async (id: string) => {
    try {
      const res = await api<{ messages: ChatMessage[] }>(`/api/conversations/${id}`);
      setActiveId(id);
      setMessages(res.messages);
      setShowList(false);
    } catch { /* keep current view */ }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { documents } = await api<{ documents: DocumentRecord[] }>("/api/documents");
        const ready = documents.filter((d) => d.status === "ready");
        setDocs(ready);
        const preset = (params.get("docs") ?? "").split(",").filter((id) => ready.some((d) => d.id === id));
        setSelected(preset.length ? preset : ready.map((d) => d.id));
      } catch { setDocs([]); }
    })();
    void refreshConversations();
    const c = params.get("c");
    if (c) void openConversation(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages.length, loading]);

  const send = async (text: string, retryOfId?: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading || selected.length === 0) return;
    setInput("");
    setMessages((m) => [
      ...m.filter((x) => x.id !== retryOfId),
      ...(retryOfId ? [] : [{ id: uid(), role: "user" as const, content: trimmed, sources: null, created_at: new Date().toISOString() }]),
    ]);
    setLoading(true);
    try {
      const res = await api<{ conversationId: string; message: ChatMessage }>("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId ?? undefined, chatInput: trimmed, documentIds: selected }),
      });
      setActiveId(res.conversationId);
      setMessages((m) => [...m, res.message]);
      void refreshConversations();
    } catch (e) {
      setMessages((m) => [...m, { id: uid(), role: "assistant", content: e instanceof Error ? e.message : "Something went wrong.", sources: null, created_at: "", error: true }]);
    } finally { setLoading(false); }
  };

  const lastUserText = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const newChat = () => { setActiveId(null); setMessages([]); setShowList(false); };
  const toggleDoc = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const copy = async (m: ChatMessage) => { try { await navigator.clipboard.writeText(m.content); setCopiedId(m.id); setTimeout(() => setCopiedId(null), 1800); } catch { /* blocked */ } };

  if (docs !== null && docs.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <FileText className="mx-auto h-10 w-10 text-navy-600" aria-hidden />
        <h1 className="mt-4 font-serif text-3xl">Upload a document to start</h1>
        <p className="mt-2 text-navy-700">You can chat as soon as at least one PDF has finished processing and shows as Ready.</p>
        <Link href="/dashboard/documents" className={`${buttonVariants({ size: "lg" })} mt-6`}>Go to My Documents</Link>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {showList && <div className="fixed inset-0 z-20 bg-navy-950/40 lg:hidden" onClick={() => setShowList(false)} aria-hidden />}
      <aside className={`${showList ? "fixed inset-y-0 left-0 z-30 flex" : "hidden"} w-72 flex-col border-r border-sky-100 bg-white lg:static lg:flex`} aria-label="Conversations">
        <button onClick={newChat} className="m-3 flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"><SquarePen className="h-4 w-4" aria-hidden /> New chat</button>
        <ul className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          {conversations.length === 0 && <li className="px-2 py-2 text-sm text-navy-700">Your conversations appear here.</li>}
          {conversations.map((c) => (
            <li key={c.id}><button onClick={() => void openConversation(c.id)} aria-current={c.id === activeId ? "true" : undefined}
              className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm ${c.id === activeId ? "bg-sky-100 font-medium" : "hover:bg-sky-50"}`}>{c.title}</button></li>
          ))}
        </ul>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-b border-sky-100 bg-white px-4 py-3">
          <button onClick={() => setShowList(true)} aria-label="Conversations" className="rounded-md p-2 hover:bg-sky-100 lg:hidden"><History className="h-5 w-5" aria-hidden /></button>
          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-sky-300 px-3 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
              <FileText className="h-4 w-4" aria-hidden />
              {docs === null ? "Loading…" : selected.length === docs.length ? "All ready documents" : `${selected.length} of ${docs.length} documents`}
              <ChevronDown className="h-4 w-4" aria-hidden />
            </summary>
            <div className="absolute left-0 z-10 mt-2 max-h-72 w-72 overflow-y-auto rounded-xl border border-sky-200 bg-white p-2 shadow-lg">
              <button onClick={() => setSelected(selected.length === docs?.length ? [] : (docs ?? []).map((d) => d.id))} className="w-full rounded-md px-2 py-1.5 text-left text-sm font-medium hover:bg-sky-50">
                {selected.length === docs?.length ? "Clear selection" : "Select all"}
              </button>
              {(docs ?? []).map((d) => (
                <label key={d.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-sky-50">
                  <input type="checkbox" checked={selected.includes(d.id)} onChange={() => toggleDoc(d.id)} /> <span className="truncate">{d.file_name}</span>
                </label>
              ))}
            </div>
          </details>
          <p className="hidden truncate text-sm text-navy-700 sm:block">Answers use only the selected documents.</p>
        </header>

        <div className="flex-1 overflow-y-auto" aria-live="polite">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-4 py-10">
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl">What would you like to learn from your documents?</h1>
              <ul className="mt-6 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <li key={s}><button disabled={selected.length === 0} onClick={() => void send(s)} className="rounded-full border border-sky-300 bg-white px-4 py-2 text-sm hover:border-sky-500 disabled:opacity-50">{s}</button></li>
                ))}
              </ul>
              {selected.length === 0 && docs && <p className="mt-4 text-sm text-amber-800">Select at least one document to ask a question.</p>}
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
              {messages.map((m) => m.role === "user" ? (
                <p key={m.id} className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-sky-100 px-4 py-2.5 text-[15px] sm:max-w-[75%]">{m.content}</p>
              ) : (
                <div key={m.id} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-900 text-white" aria-hidden><GraduationCap className="h-4 w-4" /></span>
                  <div className="min-w-0 max-w-[85%] sm:max-w-[75%]">
                    {m.error ? (
                      <div role="alert" className="rounded-2xl rounded-tl-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                        {m.content}
                        <button onClick={() => void send(lastUserText, m.id)} className="mt-2 flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold ring-1 ring-red-200"><RotateCcw className="h-3.5 w-3.5" aria-hidden /> Try again</button>
                      </div>
                    ) : (
                      <>
                        <div className="rounded-2xl rounded-tl-md border border-sky-100 bg-white px-4 py-3 text-[15px] leading-relaxed shadow-sm">
                          <div className="md break-words"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ({ node, ...p }) => <a {...p} target="_blank" rel="noopener noreferrer" /> }}>{m.content}</ReactMarkdown></div>
                          {m.sources && m.sources.length > 0 && (
                            <div className="mt-3 border-t border-sky-100 pt-3">
                              <p className="mb-1.5 text-xs font-medium text-navy-700/70">Sources</p>
                              <ul className="flex flex-wrap gap-2">
                                {m.sources.map((s, i) => (
                                  <li key={i} className="flex items-center gap-1.5 rounded-md bg-mark px-2.5 py-1 text-xs text-navy-900"><FileText className="h-3.5 w-3.5" aria-hidden />{s.document_name}{s.page ? ` · p. ${s.page}` : ""}{s.section ? ` · ${s.section}` : ""}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <button onClick={() => void copy(m)} className="mt-1.5 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-navy-700/70 hover:bg-sky-100">
                          {copiedId === m.id ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />} {copiedId === m.id ? "Copied" : "Copy answer"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {loading && <p className="flex items-center gap-2 text-sm text-navy-700" role="status"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Reading your documents…</p>}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="border-t border-sky-100 bg-paper px-4 pb-4 pt-3">
          <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-sky-200 bg-white p-2 focus-within:border-sky-500">
            <label htmlFor="chat-input" className="sr-only">Message</label>
            <textarea id="chat-input" rows={1} value={input} onChange={(e) => setInput(e.target.value)} maxLength={4000}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(input); } }}
              placeholder="Ask about your documents…" className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] outline-none" />
            <button onClick={() => void send(input)} disabled={!input.trim() || loading || selected.length === 0} aria-label="Send message"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-white hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-sky-200"><ArrowUp className="h-5 w-5" aria-hidden /></button>
          </div>
          <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-navy-700/60">AI can make mistakes. Check important details in the original document.</p>
        </div>
      </section>
    </div>
  );
}
