-- Phase 0: households, members and wall-display devices.
-- Every household-owned row carries household_id, and row level security
-- limits reads and writes to members of that household.

create extension if not exists pgcrypto;

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  timezone text not null default 'Europe/Dublin',
  currency char(3) not null default 'EUR',
  default_locale text not null default 'en' check (default_locale in ('en', 'uk')),
  latitude double precision,
  longitude double precision,
  -- Shared once with the other adult so they can join.
  invite_code text not null unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8)),
  created_at timestamptz not null default now()
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  -- Null for profiles without a login (children, guests), kept for later phases.
  user_id uuid unique references auth.users (id) on delete set null,
  role text not null default 'adult' check (role in ('adult', 'child')),
  display_name text not null check (char_length(display_name) between 1 and 40),
  avatar text not null default '🦊',
  color text not null default '#2563eb' check (color ~ '^#[0-9a-fA-F]{6}$'),
  locale text not null default 'en' check (locale in ('en', 'uk')),
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  -- Used on the touch tablet in phase 2; stored as a bcrypt hash.
  pin_hash text,
  created_at timestamptz not null default now()
);
create index members_household_idx on public.members (household_id);

-- Wall displays are paired once and then read the dashboard as "the house".
create table public.devices (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null default 'Wall display',
  token_hash text not null unique,
  touch_enabled boolean not null default false,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

-- Helpers -------------------------------------------------------------------

create or replace function public.current_household_id()
returns uuid
language sql stable security definer set search_path = public
as $$
  select household_id from public.members where user_id = auth.uid()
$$;

create or replace function public.is_household_adult(target uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.members
    where user_id = auth.uid() and household_id = target and role = 'adult'
  )
$$;

-- First adult creates the household and their own member row in one step.
create or replace function public.create_household(household_name text, member_name text, member_locale text default 'en')
returns uuid
language plpgsql security definer set search_path = public
as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.members where user_id = auth.uid()) then
    raise exception 'already in a household';
  end if;
  insert into public.households (name, default_locale) values (household_name, member_locale) returning id into new_id;
  insert into public.members (household_id, user_id, display_name, locale) values (new_id, auth.uid(), member_name, member_locale);
  return new_id;
end;
$$;

-- Other adults join with the invite code.
create or replace function public.join_household(code text, member_name text, member_locale text default 'en')
returns uuid
language plpgsql security definer set search_path = public
as $$
declare target uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.members where user_id = auth.uid()) then
    raise exception 'already in a household';
  end if;
  select id into target from public.households where invite_code = upper(trim(code));
  if target is null then raise exception 'invalid invite code'; end if;
  insert into public.members (household_id, user_id, display_name, locale) values (target, auth.uid(), member_name, member_locale);
  return target;
end;
$$;

revoke all on function public.create_household(text, text, text) from public, anon;
revoke all on function public.join_household(text, text, text) from public, anon;
grant execute on function public.create_household(text, text, text) to authenticated;
grant execute on function public.join_household(text, text, text) to authenticated;

-- Row level security ----------------------------------------------------------

alter table public.households enable row level security;
alter table public.members enable row level security;
alter table public.devices enable row level security;

create policy "members read their household" on public.households
  for select using (id = public.current_household_id());
create policy "adults update their household" on public.households
  for update using (public.is_household_adult(id)) with check (public.is_household_adult(id));

create policy "members read housemates" on public.members
  for select using (household_id = public.current_household_id());
create policy "members update own profile" on public.members
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid() and household_id = public.current_household_id());
create policy "adults manage loginless profiles" on public.members
  for all using (user_id is null and public.is_household_adult(household_id))
  with check (user_id is null and public.is_household_adult(household_id));

create policy "adults manage devices" on public.devices
  for all using (public.is_household_adult(household_id))
  with check (public.is_household_adult(household_id));

-- A member must not promote themselves or move households through a profile edit.
create or replace function public.guard_member_update()
returns trigger
language plpgsql
as $$
begin
  if new.household_id <> old.household_id or new.role <> old.role or new.user_id is distinct from old.user_id then
    raise exception 'household, role and login cannot be changed here';
  end if;
  return new;
end;
$$;
create trigger members_guard before update on public.members
  for each row execute function public.guard_member_update();
