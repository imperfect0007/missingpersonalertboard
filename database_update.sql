-- ==========================
-- COMPLETE DATABASE MIGRATION SCRIPT
-- ==========================
-- This script creates/updates your database to the new schema and fixes the role storage issue
-- Run this script in your Supabase SQL Editor

-- ==========================
-- 1. PROFILES TABLE
-- ==========================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'general'
    check (role in ('family','ngo','police','general')),
  phone_number text,
  email text not null unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role, phone_number)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'general'),
    new.raw_user_meta_data->>'phone_number'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Auto-update updated_at column
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists update_profiles_updated_at on profiles;
create trigger update_profiles_updated_at
before update on profiles
for each row execute function update_updated_at_column();

-- ==========================
-- 2. MISSING PERSONS TABLE
-- ==========================
create table if not exists public.missing_persons (
  id uuid primary key default gen_random_uuid(),
  posted_by uuid references public.profiles(id) on delete cascade,
  name text not null,
  age int not null,
  gender text check (gender in ('male','female','other')),
  photo_url text,
  last_seen_text text,
  last_seen_date date,
  description text not null,
  status text default 'active'
    check (status in ('active','found','closed')),
  last_seen_lat numeric not null,
  last_seen_lng numeric not null,
  created_at timestamptz default now()
);

-- ==========================
-- 3. ALERTS TABLE
-- ==========================
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  missing_id uuid references public.missing_persons(id) on delete cascade,
  alert_type text default 'email'
    check (alert_type in ('email','push')),
  status text default 'pending'
    check (status in ('pending','sent','read')),
  created_at timestamptz default now()
);

-- ==========================
-- 4. SIGHTINGS TABLE
-- ==========================
create table if not exists public.sightings (
  id uuid primary key default gen_random_uuid(),
  missing_id uuid references public.missing_persons(id) on delete cascade,
  reported_by uuid references public.profiles(id) on delete cascade,
  description text not null,
  photo_url text,
  location text not null,
  lat numeric not null,
  lng numeric not null,
  created_at timestamptz default now()
);

-- ==========================
-- 5. ROW LEVEL SECURITY (RLS)
-- ==========================
alter table profiles enable row level security;
alter table missing_persons enable row level security;
alter table sightings enable row level security;
alter table alerts enable row level security;

-- Clear old policies
drop policy if exists "Users can view all profiles" on profiles;
drop policy if exists "Users can update own profile" on profiles;
drop policy if exists "Users can insert own profile" on profiles;
drop policy if exists "Anyone can view missing persons" on missing_persons;
drop policy if exists "Only family/ngo/police can insert missing persons" on missing_persons;
drop policy if exists "Only reporter can update missing persons" on missing_persons;
drop policy if exists "Anyone can view sightings" on sightings;
drop policy if exists "Authenticated users can insert sightings" on sightings;
drop policy if exists "Only reporter can update sightings" on sightings;
drop policy if exists "Users can view own alerts" on alerts;
drop policy if exists "System can insert alerts" on alerts;
drop policy if exists "Users can update own alerts" on alerts;

-- Profiles policies
create policy "Users can view all profiles" on profiles
  for select using (true);

create policy "Users can update own profile" on profiles
  for update using (auth.uid()::uuid = id);

create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid()::uuid = id);

-- Missing persons policies
create policy "Anyone can view missing persons" on missing_persons
  for select using (true);

create policy "Only family/ngo/police can insert missing persons" on missing_persons
  for insert with check (
    exists (
      select 1 from profiles
      where id = auth.uid()::uuid and role in ('family','ngo','police')
    )
  );

create policy "Only reporter can update missing persons" on missing_persons
  for update using (posted_by = auth.uid()::uuid);

-- Sightings policies
create policy "Anyone can view sightings" on sightings
  for select using (true);

create policy "Authenticated users can insert sightings" on sightings
  for insert with check (reported_by = auth.uid()::uuid);

create policy "Only reporter can update sightings" on sightings
  for update using (reported_by = auth.uid()::uuid);

-- Alerts policies
create policy "Users can view own alerts" on alerts
  for select using (user_id = auth.uid()::uuid);

create policy "System can insert alerts" on alerts
  for insert with check (true);

create policy "Users can update own alerts" on alerts
  for update using (user_id = auth.uid()::uuid);

-- ==========================
-- 6. STORAGE BUCKET + POLICIES
-- ==========================
insert into storage.buckets (id, name, public)
values ('missing-persons', 'missing-persons', true)
on conflict (id) do nothing;

-- Drop old storage policies
drop policy if exists "Anyone can view missing person photos" on storage.objects;
drop policy if exists "Authenticated users can upload missing person photos" on storage.objects;
drop policy if exists "Users can update own uploaded photos" on storage.objects;
drop policy if exists "Users can delete own uploaded photos" on storage.objects;

-- Storage policies
create policy "Anyone can view missing person photos" on storage.objects
  for select using (bucket_id = 'missing-persons');

create policy "Authenticated users can upload missing person photos" on storage.objects
  for insert with check (bucket_id = 'missing-persons' and auth.role() = 'authenticated');

create policy "Users can update own uploaded photos" on storage.objects
  for update using (bucket_id = 'missing-persons' and auth.uid() = owner);

create policy "Users can delete own uploaded photos" on storage.objects
  for delete using (bucket_id = 'missing-persons' and auth.uid() = owner);

-- ==========================
-- 7. VERIFICATION
-- ==========================
select '✅ Migration completed successfully!' as status;
