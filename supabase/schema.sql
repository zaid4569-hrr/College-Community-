-- ============================================================================
-- Innovative Titans (SRPCE · srpce.ac.in) — Supabase PostgreSQL Schema & RLS
-- Configured for Firebase Authentication + Supabase Data API (`sb_publishable_...` / `anon`)
-- Super-Admin: kingzaid4569@gmail.com
-- ============================================================================

-- 1. Users / Community Profiles Table
create table if not exists public.users (
  id text primary key,
  full_name text not null,
  email text not null unique,
  role text not null default 'member' check (role in ('member', 'admin')),
  membership_tier text not null default 'free' check (membership_tier in ('free', 'pro')),
  titan_id text not null unique,
  branch text not null,
  year text not null,
  enrollment_no text not null,
  phone text not null,
  avatar_url text not null,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;

insert into public.users (
  id, full_name, email, role, membership_tier, titan_id,
  branch, year, enrollment_no, phone, avatar_url
) values (
  'usr_super_zaid',
  'Zaid Khan',
  'kingzaid4569@gmail.com',
  'admin',
  'pro',
  'IT-SRPCE-2026-0001',
  'Computer Science & Engineering',
  '4th Year',
  'SRPCE23CSE001',
  '9823011223',
  'https://api.dicebear.com/9.x/initials/svg?seed=Zaid%20Khan&backgroundColor=a3e635,7c3aed&textColor=0f172a'
)
on conflict (email) do update set role = 'admin', membership_tier = 'pro';

drop policy if exists "Allow read users" on public.users;
create policy "Allow read users"
  on public.users for select
  using (true);

drop policy if exists "Allow insert member profile" on public.users;
create policy "Allow insert member profile"
  on public.users for insert
  with check (role = 'member');

drop policy if exists "Allow update user profile without role escalation" on public.users;
drop policy if exists "Allow update access on users" on public.users;
create policy "Allow update access on users"
  on public.users for update
  to anon, authenticated
  using (true)
  with check (true);

create schema if not exists private_auth;
create or replace function private_auth.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and current_user in ('anon', 'authenticated') then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.users;
create trigger trg_prevent_role_escalation
before update on public.users
for each row
execute function private_auth.prevent_role_escalation();

-- 2. Event Registrations Table
create table if not exists public.event_registrations (
  id text primary key,
  registration_code text not null unique,
  event_id text not null,
  user_id text not null references public.users(id) on delete cascade,
  user_email text not null,
  user_name text not null,
  team_name text,
  team_members text[] not null default '{}',
  branch text not null,
  year text not null,
  enrollment_no text not null,
  phone text not null,
  status text not null default 'CONFIRMED',
  registered_at timestamptz not null default now(),
  unique (event_id, user_id)
);

alter table public.event_registrations enable row level security;

drop policy if exists "Allow read registrations" on public.event_registrations;
create policy "Allow read registrations"
  on public.event_registrations for select
  using (true);

drop policy if exists "Allow create registrations" on public.event_registrations;
create policy "Allow create registrations"
  on public.event_registrations for insert
  with check (true);

-- 3. Contact Messages Table
create table if not exists public.contact_messages (
  id text primary key,
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can submit contact message" on public.contact_messages;
create policy "Anyone can submit contact message"
  on public.contact_messages for insert
  with check (true);

drop policy if exists "Allow read contact messages" on public.contact_messages;
create policy "Allow read contact messages"
  on public.contact_messages for select
  using (true);

-- 4. SOC-Level Security & Audit Logs Table
create table if not exists public.soc_audit_logs (
  id text primary key,
  action text not null,
  actor text not null,
  details text not null,
  severity text not null check (severity in ('info', 'warning', 'security')),
  created_at timestamptz not null default now()
);

alter table public.soc_audit_logs enable row level security;

drop policy if exists "Allow append soc audit logs" on public.soc_audit_logs;
create policy "Allow append soc audit logs"
  on public.soc_audit_logs for insert
  with check (true);

drop policy if exists "Allow read soc audit logs" on public.soc_audit_logs;
create policy "Allow read soc audit logs"
  on public.soc_audit_logs for select
  using (true);

-- 5. Schema & Table Privileges for Supabase Data API (`anon` & `authenticated`)
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.users to anon, authenticated;
grant select, insert on table public.event_registrations to anon, authenticated;
grant select, insert on table public.contact_messages to anon, authenticated;
grant select, insert on table public.soc_audit_logs to anon, authenticated;
