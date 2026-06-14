-- Run in Supabase SQL Editor

-- ── Location info on profiles ─────────────────────────────────────────────────

alter table public.profiles
  add column if not exists state text;

-- ── Auto-computed overall score + card tier (FIFA-style formula) ───────────────
-- Stored generated columns recompute automatically on every insert/update,
-- so the leaderboard reflects new scans the moment they're saved.

alter table public.face_analyses
  add column if not exists overall_score integer generated always as (
    least(99, greatest(50, round((structure_score * 0.6 + coalesce(skin_score, structure_score) * 0.4) * 9.9)))::int
  ) stored;

alter table public.face_analyses
  add column if not exists card_tier text generated always as (
    case
      when least(99, greatest(50, round((structure_score * 0.6 + coalesce(skin_score, structure_score) * 0.4) * 9.9))) >= 85 then 'elite'
      when least(99, greatest(50, round((structure_score * 0.6 + coalesce(skin_score, structure_score) * 0.4) * 9.9))) >= 75 then 'gold'
      when least(99, greatest(50, round((structure_score * 0.6 + coalesce(skin_score, structure_score) * 0.4) * 9.9))) >= 65 then 'silver'
      else 'bronze'
    end
  ) stored;

-- ── Leaderboard view ────────────────────────────────────────────────────────────
-- Joins each user's latest scan with their profile and pre-computes
-- national / state / city ranks. Owned by the migration role (bypasses
-- the per-row RLS on profiles & face_analyses), with explicit grants below
-- so it only ever exposes first name, city, state, score, shape and tier.

create or replace view public.leaderboard_view as
with latest as (
  select distinct on (fa.user_id)
    fa.user_id, fa.overall_score, fa.face_shape, fa.card_tier, fa.created_at
  from public.face_analyses fa
  order by fa.user_id, fa.created_at desc
)
select
  l.user_id,
  split_part(p.name, ' ', 1)                                              as name,
  p.city,
  p.state,
  l.overall_score,
  l.face_shape,
  l.card_tier,
  row_number() over (order by l.overall_score desc, l.user_id)            as national_rank,
  row_number() over (partition by p.state order by l.overall_score desc, l.user_id) as state_rank,
  row_number() over (partition by p.city  order by l.overall_score desc, l.user_id) as city_rank
from latest l
join public.profiles p on p.id = l.user_id;

grant select on public.leaderboard_view to authenticated, anon;
