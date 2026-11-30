"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  FileText,
  GraduationCap,
  History,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
  SquarePen,
  X,
} from "lucide-react";
import { api } from "@/lib/client-api";
import type { ChatMessage, ConversationRecord, DocumentRecord } from "@/types";

const SUGGESTIONS = [
  "Summarize this document.",
  "What are the most important points?",
  "Explain this topic simply.",
  "Find important dates and deadlines.",
  "Compare information across my documents.",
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
    try {
      setConversations(
        (await api<{ conversations: ConversationRecord[] }>("/api/conversations"))
          .conversations
      );
    } catch {
      /* sidebar list is non-critical */
    }
  }, []);

  const openConversation = useCallback(async (id: string) => {
    try {
      const res = await api<{ messages: ChatMessage[] }>(
        `/api/conversations/${id}`
      );
      setActiveId(id);
      setMessages(res.messages);
      setShowList(false);
    } catch {
      /* keep current view */
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { documents } = await api<{ documents: DocumentRecord[] }>(
          "/api/documents"
        );
        const ready = documents.filter((d) => d.status === "ready");
        setDocs(ready);
        const preset = (params.get("docs") ?? "")
          .split(",")
          .filter((id) => ready.some((d) => d.id === id));
        setSelected(preset.length ? preset : ready.map((d) => d.id));
      } catch {
        setDocs([]);
      }
    })();
    void refreshConversations();
    const c = params.get("c");
    if (c) void openConversation(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading]);

  const send = async (text: string, retryOfId?: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading || selected.length === 0) return;
    setInput("");
    setMessages((m) => [
      ...m.filter((x) => x.id !== retryOfId),
      ...(retryOfId
        ? []
        : [
            {
              id: uid(),
              role: "user" as const,
              content: trimmed,
              sources: null,
              created_at: new Date().toISOString(),
            },
          ]),
    ]);
    setLoading(true);
    try {
      const res = await api<{ conversationId: string; message: ChatMessage }>(
        "/api/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: activeId ?? undefined,
            chatInput: trimmed,
            documentIds: selected,
          }),
        }
      );
      setActiveId(res.conversationId);
      setMessages((m) => [...m, res.message]);
      void refreshConversations();
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          id: uid(),
          role: "assistant",
          content:
            e instanceof Error ? e.message : "Something went wrong.",
          sources: null,
          created_at: "",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const lastUserText =
    [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const newChat = () => {
    setActiveId(null);
    setMessages([]);
    setShowList(false);
  };
  const toggleDoc = (id: string) =>
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
    );
  const copy = async (m: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      /* blocked */
    }
  };

  if (docs !== null && docs.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
          <FileText className="h-6 w-6" aria-hidden />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950">
          Upload a document to start
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          You can chat as soon as at least one PDF has finished processing and
          shows as Ready.
        </p>
        <Link
          href="/dashboard/documents"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(79,70,229,0.25)] transition-all"
        >
          Go to My Documents
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-slate-50 text-slate-900">
      {/* Mobile Conversation Drawer Backdrop */}
      <AnimatePresence>
        {showList && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-20 bg-slate-950/40 backdrop-blur-xs lg:hidden"
            onClick={() => setShowList(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>

      {/* CONVERSATIONS SIDEBAR */}
      <aside
        className={`${
          showList ? "fixed inset-y-0 left-0 z-30 flex shadow-2xl" : "hidden"
        } w-72 flex-col border-r border-slate-200/90 bg-white lg:static lg:flex`}
        aria-label="Conversations"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Chats
          </span>
          <button
            type="button"
            onClick={() => setShowList(false)}
            aria-label="Close conversations"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <button
          type="button"
          onClick={newChat}
          className="m-3 flex items-center justify-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(79,70,229,0.22)] transition-all cursor-pointer"
        >
          <SquarePen className="h-4 w-4" aria-hidden />
          <span>New chat</span>
        </button>

        <ul className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {conversations.length === 0 && (
            <li className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-500">
              Your conversations appear here.
            </li>
          )}
          {conversations.map((c) => {
            const isCurrent = c.id === activeId;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => void openConversation(c.id)}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`w-full truncate rounded-xl px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/70"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-950 border border-transparent"
                  }`}
                >
                  {c.title}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* MAIN CHAT WORKSPACE */}
      <section className="flex min-w-0 flex-1 flex-col">
        {/* Top Context Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowList(true)}
              aria-label="Conversations"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <History className="h-4 w-4" aria-hidden />
            </button>

            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 hover:bg-indigo-50/60 hover:border-indigo-200 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 transition-colors [&::-webkit-details-marker]:hidden">
                <FileText className="h-4 w-4 text-indigo-600" aria-hidden />
                <span>
                  {docs === null
                    ? "Loading…"
                    : selected.length === docs.length
                    ? "All ready documents"
                    : `${selected.length} of ${docs.length} documents`}
                </span>
                <ChevronDown
                  className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>

              <div className="absolute left-0 z-20 mt-2 max-h-72 w-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <button
                  type="button"
                  onClick={() =>
                    setSelected(
                      selected.length === docs?.length
                        ? []
                        : (docs ?? []).map((d) => d.id)
                    )
                  }
                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                >
                  {selected.length === docs?.length
                    ? "Clear selection"
                    : "Select all"}
                </button>
                <div className="my-1 border-t border-slate-100" />
                {(docs ?? []).map((d) => (
                  <label
                    key={d.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(d.id)}
                      onChange={() => toggleDoc(d.id)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="truncate font-medium">{d.file_name}</span>
                  </label>
                ))}
              </div>
            </details>
          </div>

          <p className="hidden truncate text-xs font-medium text-slate-500 sm:block">
            Answers use only the selected documents.
          </p>
        </header>

        {/* Messages / Empty Suggestions Area */}
        <div className="flex-1 overflow-y-auto" aria-live="polite">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-4 py-10"
            >
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white border border-slate-200/90 px-3.5 py-1 text-xs font-medium text-slate-600 shadow-2xs mb-4">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
                <span>Grounded in your library</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
                What would you like to learn from your documents?
              </h1>

              <ul className="mt-6 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      disabled={selected.length === 0}
                      onClick={() => void send(s)}
                      className="rounded-full border border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 shadow-2xs transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>

              {selected.length === 0 && docs && (
                <p className="mt-4 inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-indigo-900">
                  <Info className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Select at least one document to ask a question.</span>
                </p>
              )}
            </motion.div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
              {messages.map((m) =>
                m.role === "user" ? (
                  <motion.p
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-3 text-sm sm:text-[15px] text-white shadow-[0_6px_20px_rgba(79,70,229,0.22)] sm:max-w-[75%]"
                  >
                    {m.content}
                  </motion.p>
                ) : (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex gap-3"
                  >
                    <span
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200/80 shadow-2xs"
                      aria-hidden
                    >
                      <GraduationCap className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 max-w-[88%] sm:max-w-[78%]">
                      {m.error ? (
                        <div
                          role="alert"
                          className="rounded-2xl rounded-tl-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
                        >
                          {m.content}
                          <button
                            type="button"
                            onClick={() => void send(lastUserText, m.id)}
                            className="mt-2.5 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100/60 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                            <span>Try again</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-slate-800 shadow-[0_4px_18px_rgba(15,23,42,0.04)]">
                            <div className="md break-words">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  a: ({ node, ...p }) => (
                                    <a
                                      {...p}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-indigo-600 underline hover:text-indigo-700"
                                    />
                                  ),
                                }}
                              >
                                {m.content}
                              </ReactMarkdown>
                            </div>

                            {m.sources && m.sources.length > 0 && (
                              <div className="mt-3.5 border-t border-slate-100 pt-3">
                                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                  Sources
                                </p>
                                <ul className="flex flex-wrap gap-2">
                                  {m.sources.map((s, i) => (
                                    <li
                                      key={i}
                                      className="flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200/80 px-3 py-1 text-xs font-semibold text-indigo-950"
                                    >
                                      <FileText
                                        className="h-3.5 w-3.5 text-indigo-600"
                                        aria-hidden
                                      />
                                      <span>
                                        {s.document_name}
                                        {s.page ? ` · p. ${s.page}` : ""}
                                        {s.section ? ` · ${s.section}` : ""}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => void copy(m)}
                            className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                          >
                            {copiedId === m.id ? (
                              <Check
                                className="h-3.5 w-3.5 text-indigo-600"
                                aria-hidden
                              />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden />
                            )}
                            <span>
                              {copiedId === m.id ? "Copied" : "Copy answer"}
                            </span>
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                )
              )}

              {loading && (
                <div
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 shadow-2xs"
                  role="status"
                >
                  <Loader2
                    className="h-4 w-4 animate-spin text-indigo-600"
                    aria-hidden
                  />
                  <span>Reading your documents…</span>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* COMPOSER BAR */}
        <div className="border-t border-slate-200/80 bg-white/90 backdrop-blur-md px-4 pb-4 pt-3">
          <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-2 shadow-2xs focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <textarea
              id="chat-input"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={4000}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              placeholder="Ask about your documents…"
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm sm:text-[15px] text-slate-900 placeholder:text-slate-400 outline-none"
            />
            <button
              type="button"
              onClick={() => void send(input)}
              disabled={!input.trim() || loading || selected.length === 0}
              aria-label="Send message"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition-all disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
            >
              <ArrowUp className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-slate-400">
            AI can make mistakes. Check important details in the original
            document.
          </p>
        </div>
      </section>
    </div>
  );
}