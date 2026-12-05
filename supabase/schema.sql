-- VoxDesk — AI Voice Agents SaaS
-- Run this once in the Supabase SQL editor.

create extension if not exists pgcrypto;

-- ───────────────────────────────────────────────────────────
-- Tables
-- ───────────────────────────────────────────────────────────

create table if not exists public.businesses (
  id                 uuid primary key default gen_random_uuid(),
  owner_id           uuid not null unique references auth.users (id) on delete cascade,
  name               text not null,
  industry           text not null default 'other',
  description        text,
  phone              text,
  email              text,
  website            text,
  address            text,
  timezone           text not null default 'America/New_York',
  greeting           text not null default 'Hi! Thanks for calling. How can I help you today?',
  escalation_phone   text,
  widget_enabled     boolean not null default true,
  widget_color       text not null default '#22c55e',
  widget_position    text not null default 'bottom-right',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.agents (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references public.businesses (id) on delete cascade,
  name               text not null default 'AI Receptionist',
  role               text not null default 'Front desk receptionist',
  voice              text not null default 'alloy',
  model              text not null default 'gpt-4o-realtime-preview',
  temperature        numeric(3,2) not null default 0.70,
  system_prompt      text,
  is_active          boolean not null default true,
  transfer_enabled   boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.services (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references public.businesses (id) on delete cascade,
  name               text not null,
  description        text,
  duration_minutes   integer not null default 30,
  price              numeric(10,2),
  is_active          boolean not null default true,
  created_at         timestamptz not null default now()
);

create table if not exists public.faqs (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references public.businesses (id) on delete cascade,
  question           text not null,
  answer             text not null,
  category           text,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now()
);

create table if not exists public.appointments (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references public.businesses (id) on delete cascade,
  customer_name      text not null,
  customer_phone     text,
  customer_email     text,
  service_id         uuid references public.services (id) on delete set null,
  scheduled_at       timestamptz not null,
  duration_minutes   integer not null default 30,
  status             text not null default 'pending',
  notes              text,
  created_at         timestamptz not null default now()
);

create table if not exists public.conversations (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references public.businesses (id) on delete cascade,
  caller_name        text,
  caller_phone       text,
  channel            text not null default 'widget',
  duration_seconds   integer not null default 0,
  sentiment          text not null default 'neutral',
  summary            text,
  transcript         jsonb not null default '[]'::jsonb,
  outcome            text,
  created_at         timestamptz not null default now()
);

-- ───────────────────────────────────────────────────────────
-- Indexes
-- ───────────────────────────────────────────────────────────

create index if not exists idx_agents_business on public.agents (business_id);
create index if not exists idx_services_business on public.services (business_id);
create index if not exists idx_faqs_business on public.faqs (business_id);
create index if not exists idx_appointments_business on public.appointments (business_id, scheduled_at);
create index if not exists idx_conversations_business on public.conversations (business_id, created_at desc);

-- ───────────────────────────────────────────────────────────
-- updated_at trigger
-- ───────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_businesses_updated on public.businesses;
create trigger trg_businesses_updated
  before update on public.businesses
  for each row execute function public.set_updated_at();

drop trigger if exists trg_agents_updated on public.agents;
create trigger trg_agents_updated
  before update on public.agents
  for each row execute function public.set_updated_at();

-- ───────────────────────────────────────────────────────────
-- Auto-create a business + default agent when a user signs up
-- ───────────────────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  biz_name text;
  biz_id uuid;
begin
  biz_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'business_name', ''),
    split_part(coalesce(new.email, 'my-business'), '@', 1)
  );

  insert into public.businesses (owner_id, name, industry)
  values (new.id, biz_name, 'other')
  on conflict (owner_id) do nothing
  returning id into biz_id;

  if biz_id is null then
    select id into biz_id from public.businesses where owner_id = new.id;
  end if;

  if biz_id is not null then
    insert into public.agents (business_id, name, role, is_active)
    values (biz_id, 'AI Receptionist', 'Front desk receptionist', true);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill accounts created before this schema or signup trigger was installed.
insert into public.businesses (owner_id, name, industry)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'business_name', ''),
    split_part(coalesce(u.email, 'my-business'), '@', 1)
  ),
  'other'
from auth.users u
where not exists (
  select 1
  from public.businesses b
  where b.owner_id = u.id
)
on conflict (owner_id) do nothing;

insert into public.agents (business_id, name, role, is_active)
select b.id, 'AI Receptionist', 'Front desk receptionist', true
from public.businesses b
where not exists (
  select 1
  from public.agents a
  where a.business_id = b.id
);

-- ───────────────────────────────────────────────────────────
-- Row Level Security
-- ───────────────────────────────────────────────────────────

alter table public.businesses    enable row level security;
alter table public.agents        enable row level security;
alter table public.services      enable row level security;
alter table public.faqs          enable row level security;
alter table public.appointments  enable row level security;
alter table public.conversations enable row level security;

-- businesses: owner only
drop policy if exists "businesses_select_own" on public.businesses;
create policy "businesses_select_own" on public.businesses
  for select using (owner_id = auth.uid());

drop policy if exists "businesses_insert_own" on public.businesses;
create policy "businesses_insert_own" on public.businesses
  for insert with check (owner_id = auth.uid());

drop policy if exists "businesses_update_own" on public.businesses;
create policy "businesses_update_own" on public.businesses
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- child tables: rows belonging to the owner's business
do $$
declare
  tbl text;
begin
  foreach tbl in array array['agents', 'services', 'faqs', 'appointments', 'conversations']
  loop
    execute format('drop policy if exists "%s_select_own" on public.%I;', tbl, tbl);
    execute format(
      'create policy "%s_select_own" on public.%I for select using (business_id in (select id from public.businesses where owner_id = auth.uid()));',
      tbl, tbl
    );

    execute format('drop policy if exists "%s_insert_own" on public.%I;', tbl, tbl);
    execute format(
      'create policy "%s_insert_own" on public.%I for insert with check (business_id in (select id from public.businesses where owner_id = auth.uid()));',
      tbl, tbl
    );

    execute format('drop policy if exists "%s_update_own" on public.%I;', tbl, tbl);
    execute format(
      'create policy "%s_update_own" on public.%I for update using (business_id in (select id from public.businesses where owner_id = auth.uid())) with check (business_id in (select id from public.businesses where owner_id = auth.uid()));',
      tbl, tbl
    );

    execute format('drop policy if exists "%s_delete_own" on public.%I;', tbl, tbl);
    execute format(
      'create policy "%s_delete_own" on public.%I for delete using (business_id in (select id from public.businesses where owner_id = auth.uid()));',
      tbl, tbl
    );
  end loop;
end;
$$;

-- ───────────────────────────────────────────────────────────
-- Grants
-- ───────────────────────────────────────────────────────────

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to anon;
grant execute on function public.set_updated_at() to anon, authenticated;
grant execute on function public.handle_new_user() to anon, authenticated;

-- Note: anonymous widget traffic is handled server-side with the service role,
-- so RLS still protects all direct client access.
