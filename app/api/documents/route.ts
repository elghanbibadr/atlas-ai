import { NextResponse } from "next/server";
import { getAuth, handleUnexpected, unauthorized } from "@/lib/server/http";
import { createAdminClient } from "@/lib/supabase/admin";

const COLUMNS = "id,file_name,file_size,page_count,chunk_count,status,error_message,created_at,processed_at";
const STALE_MS = 15 * 60 * 1000;

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  try {
    const { data, error } = await auth.supabase.from("documents").select(COLUMNS).order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    // A document stuck in processing (workflow crashed, no callback) must not spin forever.
    const stale = (data ?? []).filter((d) => d.status === "processing" && Date.now() - new Date(d.created_at).getTime() > STALE_MS);
    if (stale.length) {
      await createAdminClient().from("documents")
        .update({ status: "failed", error_message: "Processing did not finish. Please upload the file again." })
        .in("id", stale.map((d) => d.id)).eq("status", "processing");
      stale.forEach((d) => { d.status = "failed"; d.error_message = "Processing did not finish. Please upload the file again."; });
    }
    return NextResponse.json({ documents: data ?? [] });
  } catch (err) {
    return handleUnexpected(err, "api/documents");
  }
}
