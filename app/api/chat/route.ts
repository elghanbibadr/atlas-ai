import { NextResponse } from "next/server";
import { fail, getAuth, handleUnexpected, unauthorized, UUID } from "@/lib/server/http";
import { callN8n, extractAnswer, extractSources, N8nError } from "@/lib/server/n8n";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const maxDuration = 90;

const MAX_INPUT = 4000;
const MAX_DOCS = 20;

export async function POST(request: Request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const chatInput = typeof body?.chatInput === "string" ? body.chatInput.trim() : "";
    const conversationId = typeof body?.conversationId === "string" ? body.conversationId : undefined;
    const rawIds = Array.isArray(body?.documentIds) ? body.documentIds : [];

    if (!chatInput) return fail(400, "empty_message", "Please type a message.");
    if (chatInput.length > MAX_INPUT) return fail(400, "too_long", "That message is too long. Please shorten it.");
    const documentIds = Array.from(new Set(rawIds.filter((x): x is string => typeof x === "string" && UUID.test(x))));
    if (documentIds.length === 0 || documentIds.length > MAX_DOCS) return fail(400, "no_documents", "Select at least one document.");
    if (conversationId !== undefined && !UUID.test(conversationId)) return fail(400, "bad_conversation", "Invalid conversation.");

    // Ownership + readiness: RLS returns only this user's documents; all requested ones must be ready.
    const { data: owned } = await auth.supabase.from("documents").select("id,status").in("id", documentIds);
    if (!owned || owned.length !== documentIds.length) return fail(403, "forbidden_documents", "One of the selected documents isn't available.");
    if (owned.some((d) => d.status !== "ready")) return fail(409, "not_ready", "Wait until the selected documents are ready.");

    const admin = createAdminClient();
    let conv: { id: string; session_id: string; title: string } | null = null;
    if (conversationId) {
      const { data } = await auth.supabase.from("conversations").select("id,session_id,title").eq("id", conversationId).maybeSingle();
      if (!data) return fail(404, "not_found", "Conversation not found.");
      conv = data;
    } else {
      const title = chatInput.length > 60 ? chatInput.slice(0, 60) + "…" : chatInput;
      const { data, error } = await admin.from("conversations").insert({ user_id: auth.user.id, title }).select("id,session_id,title").single();
      if (error || !data) throw new Error(`conversation insert: ${error?.message}`);
      conv = data;
    }

    // Identity comes from the verified session, so n8n can trust userId and documentIds.
    let raw: unknown;
    try {
      raw = await callN8n("N8N_CHAT_URL", {
        json: { action: "sendMessage", sessionId: conv.session_id, chatInput, userId: auth.user.id, documentIds },
      }, 80_000);
    } catch (err) {
      const timeout = err instanceof N8nError && err.kind === "timeout";
      return fail(timeout ? 504 : 502, "assistant_unavailable", timeout ? "The assistant took too long to answer. Please try again." : "The assistant is having trouble right now. Please try again.");
    }

    const answer = extractAnswer(raw);
    if (!answer) {
      console.error(`[api/chat] unreadable n8n response: ${JSON.stringify(raw).slice(0, 300)}`);
      return fail(502, "bad_response", "The assistant sent a response that could not be read. Please try again.");
    }
    const sources = extractSources(raw);

    const { data: saved, error: saveError } = await admin.from("messages").insert([
      { conversation_id: conv.id, role: "user", content: chatInput },
      { conversation_id: conv.id, role: "assistant", content: answer, sources: sources.length ? sources : null },
    ]).select("id,role,content,sources,created_at");
    if (saveError) throw new Error(`message insert: ${saveError.message}`);
    await admin.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conv.id);

    const assistant = saved?.find((m) => m.role === "assistant");
    return NextResponse.json({ conversationId: conv.id, title: conv.title, message: assistant });
  } catch (err) {
    return handleUnexpected(err, "api/chat");
  }
}
