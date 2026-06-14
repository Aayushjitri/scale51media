-- Run in Supabase SQL Editor

ALTER TABLE public.face_analyses
  ADD COLUMN IF NOT EXISTS skin_score     numeric(4,1),
  ADD COLUMN IF NOT EXISTS skin_texture   text,
  ADD COLUMN IF NOT EXISTS acne_level     text,
  ADD COLUMN IF NOT EXISTS dark_circles   text,
  ADD COLUMN IF NOT EXISTS skin_oiliness  text;
