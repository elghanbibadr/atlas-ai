import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { fail, handleUnexpected, UUID } from "@/lib/server/http";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function secretMatches(received: string | null): boolean {
  const expected = process.env.N8N_WEBHOOK_SECRET;
  if (!expected || !received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Called by the n8n ingestion workflow AFTER extraction, embedding and storage finished (or failed). */
export async function POST(request: Request) {
  if (!secretMatches(request.headers.get("x-webhook-secret"))) return fail(401, "unauthorized", "Unauthorized.");

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const id = typeof body?.document_id === "string" ? body.document_id : "";
    const status = body?.status;
    if (!UUID.test(id) || (status !== "ready" && status !== "failed")) return fail(400, "bad_request", "Invalid payload.");

    const chunks = Number(body?.chunk_count);
    const pages = Number(body?.page_count);
    const admin = createAdminClient();

    let update: Record<string, unknown>;
    if (status === "ready" && Number.isFinite(chunks) && chunks > 0) {
      update = {
        status: "ready", chunk_count: Math.round(chunks), processed_at: new Date().toISOString(), error_message: null,
        page_count: Number.isFinite(pages) && pages > 0 ? Math.round(pages) : null,
      };
    } else {
      // "ready" without any stored chunks is a failure (for example a scanned PDF with no text).
      update = {
        status: "failed", processed_at: new Date().toISOString(),
        error_message: status === "ready" ? "No readable text was found in this PDF." : "The document could not be processed.",
      };
      if (typeof body?.error === "string") console.error(`[ingest-callback] ${id}: ${body.error.slice(0, 200)}`);
    }

    const { data, error } = await admin.from("documents").update(update).eq("id", id).eq("status", "processing").select("id");
    if (error) throw new Error(error.message);
    if (!data?.length) return fail(404, "not_found", "No document is waiting for this update.");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleUnexpected(err, "api/documents/ingest-callback");
  }
}
