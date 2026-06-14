-- Run in Supabase SQL Editor

ALTER TABLE public.face_analyses
  ADD COLUMN IF NOT EXISTS forehead_size        text,
  ADD COLUMN IF NOT EXISTS nose_ratio           text,
  ADD COLUMN IF NOT EXISTS lip_ratio            text,
  ADD COLUMN IF NOT EXISTS cheekbone_definition text;
