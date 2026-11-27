import { NextResponse } from "next/server";
import { getAuth, handleUnexpected, unauthorized } from "@/lib/server/http";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  try {
    const { data, error } = await auth.supabase.from("conversations").select("id,title,created_at,updated_at").order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return NextResponse.json({ conversations: data ?? [] });
  } catch (err) {
    return handleUnexpected(err, "api/conversations");
  }
}
