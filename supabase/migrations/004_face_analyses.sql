-- Run in Supabase SQL Editor

create table if not exists public.face_analyses (
  id                uuid         default gen_random_uuid() primary key,
  user_id           uuid         references auth.users on delete cascade not null,
  face_shape        text         not null,
  jawline_score     numeric(4,1) not null,
  eye_spacing_score numeric(4,1) not null,
  symmetry_score    numeric(4,1) not null,
  structure_score   numeric(4,1) not null,
  created_at        timestamptz  default now()
);

alter table public.face_analyses enable row level security;

create policy "Users can view own analyses"
  on public.face_analyses for select
  using (auth.uid() = user_id);

create policy "Users can insert own analyses"
  on public.face_analyses for insert
  with check (auth.uid() = user_id);
