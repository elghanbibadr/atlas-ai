-- askora AI core schema. Safe to run once on a fresh or existing project (does not touch documents_gemini).
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text,
  file_size bigint not null check (file_size > 0),
  page_count int,
  chunk_count int,
  status text not null default 'uploading' check (status in ('uploading','processing','ready','failed')),
  error_message text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);
create index if not exists documents_user_created_idx on public.documents (user_id, created_at desc);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New conversation',
  session_id uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists conversations_user_updated_idx on public.conversations (user_id, updated_at desc);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  sources jsonb,
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages (conversation_id, created_at);

-- Row Level Security -------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create policy "profiles: read own" on public.profiles for select using (id = auth.uid());

-- Browser/user sessions can only READ documents. Writes (status changes, deletes) happen
-- server-side after ownership checks, so a user can never mark a file "ready" themselves.
create policy "documents: read own" on public.documents for select using (user_id = auth.uid());

create policy "conversations: read own" on public.conversations for select using (user_id = auth.uid());
create policy "conversations: delete own" on public.conversations for delete using (user_id = auth.uid());

create policy "messages: read own" on public.messages for select
  using (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()));

-- Create a profile row for every new auth user ------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Private storage bucket for PDFs. Files live at <user_id>/<document_id>.pdf -----
insert into storage.buckets (id, name, public) values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy "storage: read own files" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
-- No insert/update/delete policies: the server uploads and removes files with the service role.
