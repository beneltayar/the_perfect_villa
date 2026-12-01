-- The Perfect Villa: initial schema.
-- The client owns all game state. The server stores saves, relays boosts and
-- group buffs, and serves view-only friend summaries (VISION §11).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

-- One opaque save blob per player. Last write wins, guarded by save_version.
create table public.saves (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data text not null,
  save_version bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- Small public summary that friends can view (villa stage, tiers, achievements, recent events).
create table public.summaries (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  summary jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Friend boosts (high fives) between two online players.
create table public.boosts (
  id bigint generated always as identity primary key,
  from_user uuid not null references public.profiles (id) on delete cascade,
  to_user uuid not null references public.profiles (id) on delete cascade,
  mult real not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  check (from_user <> to_user)
);
create index boosts_to_user_expires on public.boosts (to_user, expires_at);
create index boosts_from_user_created on public.boosts (from_user, created_at);

-- Group buffs fired by one player's achievement or by group playtime; apply to everyone.
create table public.group_buffs (
  id bigint generated always as identity primary key,
  source_user uuid references public.profiles (id) on delete set null,
  achievement_id text not null,
  effect jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  unique (source_user, achievement_id)
);
create index group_buffs_expires on public.group_buffs (expires_at);

-- All access goes through the FastAPI service (service role). Lock tables down for anon/auth roles.
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.summaries enable row level security;
alter table public.boosts enable row level security;
alter table public.group_buffs enable row level security;
