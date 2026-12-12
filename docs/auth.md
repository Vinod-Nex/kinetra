# KINETRA. Authentication, Data Wallet & Supabase RLS Setup

KINETRA. runs server-side authentication via `@supabase/ssr` on the Cloudflare adapter (`prerender = false` on auth/account/dashboard routes and `src/middleware.ts`).

When `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` are unset, the application runs in clearly labelled **Demo Mode** using HMAC-signed `httpOnly` session cookies (`kinetra_demo_session`, `kinetra_demo_account`, `kinetra_csrf`, `kinetra_rl`).

## Required Environment Variables (Names Only)

Set these in `.env` / `.dev.vars` locally or via Cloudflare Workers secrets / variables:

- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `SESSION_SECRET` (optional override for HMAC signing helpers)

Never commit actual key values into git.

---

## Supabase SQL Schema & Row Level Security (`profiles`, `devices`, `consents`)

Run the following SQL in your Supabase SQL Editor to create the athlete/staff tables and enforce strict **Row Level Security (RLS)** so authenticated users can read and write only their own rows.

```sql
-- 1. Profiles table (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('Athlete', 'Coach', 'Club admin', 'Scout')),
  main_sport text not null check (main_sport in ('Football', 'Basketball', 'Rugby', 'Other')),
  country text not null,
  date_of_birth date not null,
  age_group text not null check (age_group in ('16-17', '18+')),
  parent_email text,
  guardian_confirmed boolean not null default false,
  avatar_tone text not null default 'cobalt',
  avatar_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint minor_requires_guardian check (
    age_group <> '16-17' or (parent_email is not null and parent_email <> email)
  )
);

alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can delete own profile"
  on public.profiles
  for delete
  to authenticated
  using (auth.uid() = id);

-- 2. Paired Hardware Devices table (KINETRA vests & pods)
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  serial_number text not null unique,
  nickname text not null default 'KINETRA Vest',
  size text not null check (size in ('XS', 'S', 'M', 'L', 'XL', 'XXL')),
  firmware_version text not null default 'v0.9.4-pilot',
  battery_pct smallint check (battery_pct between 0 and 100),
  last_sync_at timestamptz,
  status text not null default 'Awaiting sync',
  created_at timestamptz not null default now()
);

alter table public.devices enable row level security;

create policy "Users manage only their own devices"
  on public.devices
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Personal Data Wallet & GDPR Consents table
create table if not exists public.consents (
  user_id uuid primary key references auth.users (id) on delete cascade,
  visibility text not null default 'nobody' check (visibility in ('nobody', 'coach', 'team')),
  product_updates boolean not null default false,
  terms_accepted_at timestamptz not null,
  notify_pilot boolean not null default true,
  notify_replay boolean not null default true,
  notify_share boolean not null default true,
  notify_security boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.consents enable row level security;

create policy "Users read only their own consents"
  on public.consents
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users upsert only their own consents"
  on public.consents
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users update only their own consents"
  on public.consents
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete only their own consents"
  on public.consents
  for delete
  to authenticated
  using (auth.uid() = user_id);
```

## Safeguard & Security Rules Applied in Code

- **Protected routes (`src/middleware.ts`)**: Normalized paths for `/account`, `/dashboard`, and `/order/*` require an authenticated session and redirect to `/login?next=...` with sanitized root-relative return paths. Static prerendered pages are skipped via `context.isPrerendered`.
- **Minor safeguard (GDPR)**: Under-16 sign-ups are blocked client- and server-side; 16–17 users require a distinct parent/guardian email and remain flagged `limitedAccount = true` until guardian approval.
- **CSRF & Cookies**: Forms submit CSRF tokens validated server-side against `httpOnly`, `SameSite=Lax` cookies plus `Origin` checks.
- **Rate limiting & No enumeration**: Password and magic-link endpoints throttle failed attempts (5 per 15 min) and return uniform neutral messages on `/forgot-password` and `/login`.
