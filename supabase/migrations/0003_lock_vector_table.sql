-- OPTIONAL but recommended. Blocks direct access to the vector table from the public API (anon/authenticated).
-- n8n keeps working ONLY if its Supabase credential uses the service_role key (which bypasses RLS).
-- If your n8n credential uses the anon key, do NOT run this until you switch it.
alter table public.documents_gemini enable row level security;
