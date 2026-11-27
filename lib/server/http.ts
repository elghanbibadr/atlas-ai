import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ConfigError } from "@/lib/supabase/admin";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function fail(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** The verified user from the Supabase session cookie. Never trust an ID sent by the browser. */
export async function getAuth() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user ? { supabase, user } : null;
}

export const unauthorized = () => fail(401, "unauthorized", "Please log in to continue.");

export function handleUnexpected(err: unknown, where: string) {
  if (err instanceof ConfigError) {
    console.error(`[${where}] ${err.message}`);
    return fail(500, "not_configured", "The service is not fully configured yet. Please try again later.");
  }
  console.error(`[${where}]`, err instanceof Error ? err.message : err);
  return fail(500, "server_error", "Something went wrong. Please try again.");
}
