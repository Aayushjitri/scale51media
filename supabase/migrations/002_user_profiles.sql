-- Run this in the Supabase SQL Editor

create table if not exists public.user_profiles (
  id                   uuid        default gen_random_uuid() primary key,
  user_id              uuid        references auth.users on delete cascade not null unique,
  skin_type            text,
  sleep_hours          text,
  water_intake         text,
  face_wash_frequency  text,
  grooming_goal        text,
  activity_level       text,
  diet_type            text,
  substance_use        text,
  stress_level         text,
  budget_tier          text,
  completed_at         timestamptz,
  created_at           timestamptz default now(),
  updated_at           timestamptz default now()
);

alter table public.user_profiles enable row level security;

create policy "Users can view own user_profile"
  on public.user_profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own user_profile"
  on public.user_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own user_profile"
  on public.user_profiles for update
  using (auth.uid() = user_id);

-- Auto-update updated_at
create trigger on_user_profiles_updated
  before update on public.user_profiles
  for each row execute procedure public.handle_updated_at();
