-- ISANO KIGALI NEWS: comments table
-- Run this script once in Supabase > SQL Editor > New query.

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  news_id text not null,
  name text not null check (char_length(name) between 2 and 80),
  content text not null check (char_length(content) between 2 and 2000),
  status text not null default 'pending'
    check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists comments_news_status_created_idx
  on public.comments (news_id, status, created_at desc);

alter table public.comments enable row level security;

drop policy if exists "Public can read approved comments" on public.comments;
create policy "Public can read approved comments"
  on public.comments
  for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "Visitors can submit pending comments" on public.comments;
create policy "Visitors can submit pending comments"
  on public.comments
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and char_length(name) between 2 and 80
    and char_length(content) between 2 and 2000
  );
