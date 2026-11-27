import { createClient } from "@supabase/supabase-js";

/** Service-role client. Bypasses RLS: SERVER ONLY, and only after the caller's identity/ownership is verified. */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new ConfigError("SUPABASE_SERVICE_ROLE_KEY");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export class ConfigError extends Error {
  constructor(public variable: string) { super(`Missing environment variable: ${variable}`); }
}
