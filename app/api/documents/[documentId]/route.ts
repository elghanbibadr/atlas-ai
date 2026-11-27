import { NextResponse } from "next/server";
import { fail, getAuth, handleUnexpected, unauthorized, UUID } from "@/lib/server/http";
import { createAdminClient } from "@/lib/supabase/admin";

const COLUMNS = "id,file_name,file_size,page_count,chunk_count,status,error_message,created_at,processed_at";

export async function GET(_req: Request, { params }: { params: { documentId: string } }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  if (!UUID.test(params.documentId)) return fail(404, "not_found", "Document not found.");
  const { data } = await auth.supabase.from("documents").select(COLUMNS).eq("id", params.documentId).maybeSingle();
  return data ? NextResponse.json({ document: data }) : fail(404, "not_found", "Document not found.");
}

export async function DELETE(_req: Request, { params }: { params: { documentId: string } }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  if (!UUID.test(params.documentId)) return fail(404, "not_found", "Document not found.");

  try {
    // Ownership check: RLS only returns the row if it belongs to this user.
    const { data: doc } = await auth.supabase.from("documents").select("id,storage_path").eq("id", params.documentId).maybeSingle();
    if (!doc) return fail(404, "not_found", "Document not found.");

    const admin = createAdminClient();
    // Vectors first: if this fails we stop, so the row remains and the user can retry.
    const { error: vecError } = await admin.from("documents_gemini").delete()
      .eq("metadata->>document_id", doc.id).eq("metadata->>user_id", auth.user.id);
    if (vecError) throw new Error(`vector delete: ${vecError.message}`);

    if (doc.storage_path) {
      const { error: fileError } = await admin.storage.from("documents").remove([doc.storage_path]);
      if (fileError) throw new Error(`file delete: ${fileError.message}`);
    }
    const { error: rowError } = await admin.from("documents").delete().eq("id", doc.id).eq("user_id", auth.user.id);
    if (rowError) throw new Error(rowError.message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleUnexpected(err, "api/documents/delete");
  }
}
