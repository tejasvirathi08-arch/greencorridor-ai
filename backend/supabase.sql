-- Run once in the Supabase SQL Editor for a dedicated demo project.
begin;
create table if not exists public.gc_exercises (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 model_version integer not null default 1,
 report jsonb not null check (jsonb_typeof(report) = 'object')
);
alter table public.gc_exercises enable row level security;
revoke all on table public.gc_exercises from public, anon, authenticated;
grant select, insert on table public.gc_exercises to service_role;
commit;
