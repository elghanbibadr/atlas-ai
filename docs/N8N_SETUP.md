# n8n setup for askora AI

Your current workflows keep working. Build these **two new workflows** next to them (duplicate yours as a starting point).
The app never sends a user ID from the browser: the Next.js server reads it from the verified Supabase session and passes
`userId` and the already-checked `documentIds` to n8n, together with a secret header.

## 0. Shared setup

1. Generate a secret: `openssl rand -hex 32`. Put it in `.env.local` as `N8N_WEBHOOK_SECRET` **and** in n8n.
2. In n8n create a **Header Auth** credential: name `x-webhook-secret`, value = the secret. Use it on both Webhook nodes
   (Authentication: Header Auth). Requests without it are rejected by n8n.
3. Your Supabase credentials in n8n must use the **service_role** key (the vector table is written/read server-side only).
4. Run the three SQL files in `supabase/migrations/` first.

## 1. Ingestion workflow (PDF to vectors)

URL goes in `N8N_INGESTION_URL` (use the **Production** URL; activate the workflow).

1. **Webhook**: POST, path `askora-ingest`, Header Auth, *Respond: Immediately*.
   Under Options set **Binary Property** to `file`. The app sends form fields `document_id`, `user_id`, `file_name`,
   `callback_url` plus the PDF as `file`.
2. **Supabase Vector Store** (Insert Documents): table `documents_gemini`, query function `match_documents_gemini` (as today).
   - Embedding: Google Gemini `gemini-embedding-001` (3072 dimensions, same as your table).
   - **Default Data Loader**: Type of Data *Binary*, binary field `file`, format PDF. If it offers *Split Pages in PDF*, keep it on:
     that is what gives chunks a page number.
   - Loader **Options > Metadata** (add all three; expressions read the Webhook body):
     - `user_id` = `{{ $('Webhook').first().json.body.user_id }}`
     - `document_id` = `{{ $('Webhook').first().json.body.document_id }}`
     - `file_name` = `{{ $('Webhook').first().json.body.file_name }}`
   - Text splitter: Recursive Character, chunk 1000, overlap 200 (as today).
   - On the Insert node, Settings > **On Error: Continue (using error output)**.
3. **Success path**, a **Code** node: `return [{ json: { chunk_count: $input.all().length } }];`
   Then an **HTTP Request**: POST `{{ $('Webhook').first().json.body.callback_url }}`, header `x-webhook-secret`, JSON body
   `{ "document_id": "{{ $('Webhook').first().json.body.document_id }}", "status": "ready", "chunk_count": {{ $json.chunk_count }} }`
4. **Error path** (from the Insert node's error output): same HTTP Request with `"status": "failed"`.

The app marks a document **Ready only when this callback arrives with chunk_count > 0**. If no callback arrives within
15 minutes the app marks it Failed. Verify in Supabase (Table editor > `documents_gemini`) that new rows have
`metadata.user_id`, `metadata.document_id` and `metadata.file_name`, and check whether page numbers appear
(usually `metadata.loc.pageNumber`). Check that the Code node's count matches the inserted rows; if it doesn't, count rows
with a Supabase "Get many" filtered on `metadata->>document_id`.

Local n8n in Docker must reach your app for the callback: set `APP_URL=http://host.docker.internal:3000`.

## 2. Chat workflow (scoped retrieval)

URL goes in `N8N_CHAT_URL`. The Supabase Vector Store node cannot filter on a list of document IDs, so retrieval uses
`match_documents_scoped` from migration 0002, which always filters by `user_id` **and** `document_id`.

1. **Webhook**: POST, path `askora-chat`, Header Auth, *Respond: Using 'Respond to Webhook' Node*.
   Body: `action`, `sessionId`, `chatInput`, `userId`, `documentIds` (array).
2. **HTTP Request "Embed question"**: POST `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent`,
   header `x-goog-api-key: <your Gemini key>`, JSON body
   `{ "content": { "parts": [ { "text": {{ JSON.stringify($json.body.chatInput) }} } ] }, "taskType": "RETRIEVAL_QUERY" }`.
   The vector is at `embedding.values`.
3. **HTTP Request "Scoped search"**: POST `<SUPABASE_URL>/rest/v1/rpc/match_documents_scoped`, headers `apikey` and
   `Authorization: Bearer <service_role key>`, JSON body:
   `{ "query_embedding": {{ JSON.stringify($json.embedding.values) }}, "p_user_id": "{{ $('Webhook').first().json.body.userId }}", "p_document_ids": {{ JSON.stringify($('Webhook').first().json.body.documentIds) }}, "match_count": 6 }`.
   Turn on Settings > **Always Output Data**.
4. **Code "Build context"**:
```js
const body = $('Webhook').first().json.body;
const rows = $input.all().map(i => i.json).filter(r => r && r.content);
const page = (r) => { const p = Number(r.metadata?.loc?.pageNumber ?? r.metadata?.page_number); return p > 0 ? p : null; };
const context = rows.map((r, i) =>
  `[${i + 1}] (${r.metadata?.file_name ?? 'document'}${page(r) ? ', page ' + page(r) : ''})\n${r.content}`).join('\n\n');
const seen = new Set(); const sources = [];
for (const r of rows) {
  const name = r.metadata?.file_name; if (!name) continue;
  const p = page(r); const k = name + '|' + p; if (seen.has(k)) continue; seen.add(k);
  sources.push({ document_name: name, ...(p ? { page: p } : {}) });
}
return [{ json: { chatInput: body.chatInput, sessionId: body.sessionId, context, sources, hasContext: rows.length > 0 } }];
```
5. **AI Agent** with Google Gemini 2.5 Flash. Prompt (User Message): `{{ $json.chatInput }}`. System message:
   > You are askora AI. Answer ONLY from the CONTEXT below, which comes from the user's selected documents. If the answer is not in the CONTEXT, say you could not find it in the selected documents. Never invent facts, page numbers or sources. Use Markdown.
   > CONTEXT: {{ $json.context }}
   Memory: **Simple Memory**, Session ID type *Define below*: `{{ $('Build context').first().json.sessionId }}`.
6. **Respond to Webhook** (JSON):
   `{{ { answer: $json.output, sources: $('Build context').first().json.hasContext ? $('Build context').first().json.sources : [] } }}`

**Sources are the passages retrieved for the question**, not a guarantee that each one was used in the answer.
The app shows only what this workflow returns and never adds its own.

**Memory:** Simple Memory lives in n8n's process and is lost on restart or when scaling to several workers.
For production swap it for **Postgres Chat Memory** (your Supabase Postgres connection string) with the same session ID.

## 3. Test checklist

1. Upload a PDF, watch Processing then Ready; check the `documents_gemini` metadata.
2. Ask a question from the PDF; confirm the answer and the source chip. Ask something not in it; it should say so.
3. Upload a second PDF; ask a cross-document question with both selected.
4. Follow-up question in the same conversation (memory); then a new chat must not remember the old one.
5. **Isolation:** sign up a second user, upload a different PDF, and ask about the first user's content. Nothing must come back.
6. Delete a document: the file, row and all `documents_gemini` rows for it must be gone.
7. Upload a scanned/image-only PDF: it must end as Failed, not Ready.
