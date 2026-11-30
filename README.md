# askora AI

Multi-user PDF chat: Next.js + Supabase (auth, database, storage) + your n8n RAG workflows (Gemini).

```
Browser -> Next.js (verified Supabase session)
        -> API routes: check user + document ownership, then call n8n with a secret header
        -> n8n ingestion / chat workflows -> Supabase pgvector + Gemini
```

## What is implemented in this code

- Landing page, sign up, log in, forgot/reset password (Supabase Auth), protected `/dashboard` routes
- Dashboard overview, My Documents (drag-and-drop multi-upload with progress, retry, search/filter/sort, multi-select, delete with confirmation, details),
  chat (one/many/all documents, history, sources, copy, retry), chat history, settings (password, delete account)
- API routes: `/api/documents` (+ `/upload`, `/[id]`, `/ingest-callback`), `/api/chat`, `/api/conversations`, `/api/account`
- SQL migrations with Row Level Security, private Storage bucket, scoped vector search function
- A document becomes **Ready only when n8n calls back** after extraction, embedding and storage succeeded

## What needs your configuration (not testable without your accounts)

- A Supabase project, the migrations, and auth redirect URLs
- The two n8n workflows in `docs/N8N_SETUP.md` (your existing workflows do NOT yet do per-user filtering)
- Nothing here has been run against real Supabase/n8n yet. Follow the test checklist before trusting it.

## Setup

1. **Supabase:** create a project. SQL Editor: run `supabase/migrations/0001...`, `0002...`, then (optional, read it first) `0003...`.
   Authentication > URL Configuration: Site URL = your app URL; add Redirect URL `<app url>/auth/callback`.
2. `npm install`, `cp .env.local.example .env.local`, fill every value. `SUPABASE_SERVICE_ROLE_KEY` stays server-side.
3. **n8n:** follow `docs/N8N_SETUP.md`, then put the two production webhook URLs and the shared secret in `.env.local`.
4. `npm run dev` and open http://localhost:3000.

## Security model

- The user ID always comes from the verified Supabase session, never from the request body.
- Documents and conversations: RLS limits reads to the owner; writes and deletes happen server-side after ownership checks.
- Chat requests are rejected unless every `documentId` belongs to the user and is Ready.
- n8n webhooks require the shared secret; the ingestion callback is verified with a constant-time comparison.
- Retrieval always filters by `user_id` and `document_id`. Deleting a document removes the vectors, the file and the row.

## Known limits and next steps

- **Upload size:** files pass through the Next.js server. On Vercel serverless the request body limit is about 4.5 MB.
  For larger PDFs, upload straight to Supabase Storage with a signed URL, or host the app on a Node server/container.
- **Vector search:** pgvector indexes support up to 2000 dimensions, so 3072-dim vectors are searched sequentially after the
  owner filter. Fine for personal libraries; for large scale, request a smaller embedding size (e.g. 768) and add an HNSW index.
- **Memory:** n8n Simple Memory is not persistent (see the n8n guide for Postgres Chat Memory).
- **Not included yet:** rate limiting per user, usage quotas, scanned-PDF OCR, automated tests.

## Deployment

Deploy the Next.js app (Vercel or any Node host), set the same environment variables with `APP_URL` = the public URL,
and make n8n reachable over HTTPS (n8n Cloud or a server behind a reverse proxy). Keep the webhook secret private and rotate it if leaked.
