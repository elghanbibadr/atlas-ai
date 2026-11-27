import { NextResponse } from "next/server";
import { fail, getAuth, handleUnexpected, unauthorized, UUID } from "@/lib/server/http";

export async function GET(_req: Request, { params }: { params: { conversationId: string } }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  if (!UUID.test(params.conversationId)) return fail(404, "not_found", "Conversation not found.");
  try {
    const { data: conv } = await auth.supabase.from("conversations").select("id,title").eq("id", params.conversationId).maybeSingle();
    if (!conv) return fail(404, "not_found", "Conversation not found.");
    const { data: messages, error } = await auth.supabase.from("messages")
      .select("id,role,content,sources,created_at").eq("conversation_id", conv.id).order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return NextResponse.json({ conversation: conv, messages: messages ?? [] });
  } catch (err) {
    return handleUnexpected(err, "api/conversations/get");
  }
}

export async function DELETE(_req: Request, { params }: { params: { conversationId: string } }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  if (!UUID.test(params.conversationId)) return fail(404, "not_found", "Conversation not found.");
  try {
    // RLS delete policy: only the owner's row matches; messages cascade.
    const { data, error } = await auth.supabase.from("conversations").delete().eq("id", params.conversationId).select("id");
    if (error) throw new Error(error.message);
    return data?.length ? NextResponse.json({ ok: true }) : fail(404, "not_found", "Conversation not found.");
  } catch (err) {
    return handleUnexpected(err, "api/conversations/delete");
  }
}
