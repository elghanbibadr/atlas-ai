import { NextResponse } from "next/server";
import { fail, getAuth, handleUnexpected, unauthorized } from "@/lib/server/http";
import { callN8n, N8nError, requireEnv } from "@/lib/server/n8n";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanFileName, hasPdfSignature, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/validation/documents";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();

  try {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return fail(400, "no_file", "Choose a PDF to upload.");
    if (file.size === 0) return fail(400, "empty_file", "That file is empty.");
    if (file.size > MAX_UPLOAD_BYTES) return fail(413, "too_large", `Files can be up to ${MAX_UPLOAD_MB} MB.`);

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!file.name.toLowerCase().endsWith(".pdf") || !hasPdfSignature(bytes)) {
      return fail(400, "not_pdf", "Only PDF files are supported.");
    }

    const appUrl = requireEnv("APP_URL").replace(/\/$/, "");
    const admin = createAdminClient();
    const fileName = cleanFileName(file.name);

    // 1. Create the record. The owner is the verified session user, never a browser-supplied ID.
    const { data: doc, error: insertError } = await admin
      .from("documents")
      .insert({ user_id: auth.user.id, file_name: fileName, file_size: file.size, status: "uploading" })
      .select("id")
      .single();
    if (insertError || !doc) throw new Error(`insert failed: ${insertError?.message}`);

    const markFailed = (message: string) =>
      admin.from("documents").update({ status: "failed", error_message: message }).eq("id", doc.id);

    // 2. Store the file privately.
    const storagePath = `${auth.user.id}/${doc.id}.pdf`;
    const { error: storageError } = await admin.storage.from("documents").upload(storagePath, bytes, { contentType: "application/pdf" });
    if (storageError) {
      console.error("[upload] storage:", storageError.message);
      await markFailed("The file could not be stored.");
      return fail(500, "storage_failed", "The file could not be saved. Please try again.");
    }
    await admin.from("documents").update({ storage_path: storagePath, status: "processing" }).eq("id", doc.id);

    // 3. Hand it to the ingestion workflow. It confirms success later via /api/documents/ingest-callback.
    const outbound = new FormData();
    outbound.append("file", new Blob([bytes], { type: "application/pdf" }), fileName);
    outbound.append("document_id", doc.id);
    outbound.append("user_id", auth.user.id);
    outbound.append("file_name", fileName);
    outbound.append("callback_url", `${appUrl}/api/documents/ingest-callback`);

    try {
      await callN8n("N8N_INGESTION_URL", { form: outbound }, 30_000);
    } catch (err) {
      await markFailed("Processing could not be started.");
      const timeout = err instanceof N8nError && err.kind === "timeout";
      return fail(502, "ingestion_unavailable", timeout ? "Processing took too long to start. Please retry." : "Processing is unavailable right now. Please retry.");
    }

    // Status stays "processing" until the workflow confirms it finished.
    return NextResponse.json({ id: doc.id, status: "processing" }, { status: 202 });
  } catch (err) {
    return handleUnexpected(err, "api/documents/upload");
  }
}
