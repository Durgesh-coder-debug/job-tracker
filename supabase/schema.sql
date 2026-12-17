-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.jobs (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  company      text not null,
  role         text not null default '',
  status       text not null default 'wishlist'
               check (status in ('wishlist', 'applied', 'interview', 'offer', 'rejected')),
  location     text not null default '',
  link         text not null default '',
  salary       text not null default '',
  notes        text not null default '',
  date_applied date,
  created_at   timestamptz not null default now()
);

create index if not exists jobs_user_id_idx on public.jobs (user_id);

-- Row-level security: every user can only see and change their own rows.
alter table public.jobs enable row level security;

drop policy if exists "Users can view their own jobs" on public.jobs;
create policy "Users can view their own jobs"
  on public.jobs for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own jobs" on public.jobs;
create policy "Users can add their own jobs"
  on public.jobs for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own jobs" on public.jobs;
create policy "Users can update their own jobs"
  on public.jobs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own jobs" on public.jobs;
create policy "Users can delete their own jobs"
  on public.jobs for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Allow logged-in users to use the table (row-level security still limits them to their own rows).
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.jobs to authenticated;