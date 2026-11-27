-- Scoped retrieval on your EXISTING documents_gemini table (id, content, metadata jsonb, embedding vector(3072)).
-- Your original match_documents_gemini function is left untouched.
-- Every chunk must carry metadata.user_id and metadata.document_id (set by the ingestion workflow).

create index if not exists documents_gemini_owner_idx
  on public.documents_gemini ((metadata->>'user_id'), (metadata->>'document_id'));

create or replace function public.match_documents_scoped(
  query_embedding vector(3072),
  p_user_id uuid,
  p_document_ids uuid[],
  match_count int default 6
)
returns table (id bigint, content text, metadata jsonb, similarity float)
language sql stable as $$
  select d.id, d.content, d.metadata, 1 - (d.embedding <=> query_embedding) as similarity
  from public.documents_gemini d
  where d.metadata->>'user_id' = p_user_id::text
    and d.metadata->>'document_id' = any (p_document_ids::text[])
  order by d.embedding <=> query_embedding
  limit least(match_count, 20);
$$;

-- Only the server (service role, used by n8n) may call it.
revoke all on function public.match_documents_scoped(vector, uuid, uuid[], int) from public, anon, authenticated;
grant execute on function public.match_documents_scoped(vector, uuid, uuid[], int) to service_role;

-- Note: pgvector indexes (hnsw/ivfflat) support at most 2000 dimensions, so a 3072-dim column is searched
-- sequentially after the owner filter above. That is fine for personal libraries; see README for scaling options.
