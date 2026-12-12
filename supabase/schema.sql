-- KINETRA. submissions table (W11 contact / pilot forms)
-- Enable this schema in Supabase when the project moves beyond demo mode.
-- Row-level security is intentionally left open here; enable RLS and a
-- service-role insert policy before storing real data.

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  form text not null check (form in ('pilot', 'contact')),
  name text not null,
  email text not null,
  role text,
  topic text,
  sport text,
  message text not null,
  consent boolean not null default false,
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_form_created_at on public.submissions (form, created_at desc);
