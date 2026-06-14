-- Run in Supabase SQL Editor

create table if not exists public.products (
  id              uuid        default gen_random_uuid() primary key,
  name            text        not null,
  brand           text        not null,
  price_inr       integer     not null,
  category        text        not null,
  problem_tags    text[]      not null default '{}',
  skin_type_tags  text[]      not null default '{}',
  budget_tier     text        not null,
  buy_link        text        not null,
  image_url       text        not null,
  created_at      timestamptz default now()
);

alter table public.products enable row level security;

-- Catalog is public read-only (no auth required to browse)
create policy "Anyone can view products"
  on public.products for select
  using (true);

-- ── Starter catalog ──────────────────────────────────────────────────────────

insert into public.products (name, brand, price_inr, category, problem_tags, skin_type_tags, budget_tier, buy_link, image_url) values
  ('Niacinamide 10% Serum',     'Minimalist',      599, 'serum',      array['dark_circles','oily_skin'],          array['oily','combination'], 'budget', 'https://www.amazon.in/s?k=Minimalist+Niacinamide+10%25+Serum',     'https://placehold.co/300x300/13131a/c0c0d0?text=Niacinamide'),
  ('Moisturising Lotion',       'Cetaphil',        399, 'moisturiser', array['dry_skin','rough_texture'],         array['dry','normal'],       'budget', 'https://www.amazon.in/s?k=Cetaphil+Moisturising+Lotion',           'https://placehold.co/300x300/13131a/c0c0d0?text=Moisturiser'),
  ('Beard Growth Oil',          'Beardo',          449, 'beard',      array['patchy_beard'],                      array['all'],                'budget', 'https://www.amazon.in/s?k=Beardo+Beard+Growth+Oil',                'https://placehold.co/300x300/13131a/c0c0d0?text=Beard+Oil'),
  ('Charcoal Face Wash',        'Mamaearth',       299, 'cleanser',   array['acne','oily_skin'],                  array['oily','combination'], 'budget', 'https://www.amazon.in/s?k=Mamaearth+Charcoal+Face+Wash',           'https://placehold.co/300x300/13131a/c0c0d0?text=Face+Wash'),
  ('Hair Serum',                'The Man Company', 349, 'hair',       array['frizzy_hair','dull_hair'],           array['all'],                'budget', 'https://www.amazon.in/s?k=The+Man+Company+Hair+Serum',             'https://placehold.co/300x300/13131a/c0c0d0?text=Hair+Serum')
on conflict do nothing;
