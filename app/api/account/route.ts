import { NextResponse } from "next/server";
import { getAuth, handleUnexpected, unauthorized } from "@/lib/server/http";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/** Deletes the account and everything it owns: vectors, stored files, rows (cascade), then the auth user. */
export async function DELETE() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  try {
    const admin = createAdminClient();
    const uid = auth.user.id;

    const { error: vecError } = await admin.from("documents_gemini").delete().eq("metadata->>user_id", uid);
    if (vecError) throw new Error(`vector delete: ${vecError.message}`);

    const { data: docs } = await admin.from("documents").select("storage_path").eq("user_id", uid);
    const paths = (docs ?? []).map((d) => d.storage_path).filter((p): p is string => !!p);
    if (paths.length) {
      const { error } = await admin.storage.from("documents").remove(paths);
      if (error) throw new Error(`file delete: ${error.message}`);
    }
    const { error: userError } = await admin.auth.admin.deleteUser(uid);
    if (userError) throw new Error(`user delete: ${userError.message}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleUnexpected(err, "api/account");
  }
}
