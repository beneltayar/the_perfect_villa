-- The Perfect Villa: Supabase-only backend (replaces the FastAPI server).
--
-- Drops the tables from the init migration (they never held real data) and recreates them
-- with row-level security and RPCs, so this works whether or not init already ran.
drop table if exists public.boosts, public.group_buffs, public.summaries, public.saves, public.profiles cascade;

-- Schema, row-level security and RPCs.
--
-- There is no app server. The client owns all game state and talks to Supabase directly:
--   * saves:      one opaque blob per player (put_save guards against overwriting a newer one)
--   * heartbeat:  presence + public summary, returns friends, boosts and group buffs in one call
--   * send_boost: high-five an online friend (both get a timed income boost, with a cooldown)
--   * fire_group_buff: an achievement buffs the whole group (once per player per achievement)
-- Rules live in SECURITY DEFINER functions; tables are read-only (or own-row) for clients.

-- ---------------------------------------------------------------- tables

-- Who may play. Exact emails (lowercase), or '*@domain' for a whole domain (local dev only).
create table public.allowed_emails (
  email text primary key check (email = lower(email))
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

create table public.saves (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data text not null check (length(data) <= 2000000),
  save_version bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table public.summaries (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  summary jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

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
create index boosts_from_to_created on public.boosts (from_user, to_user, created_at desc);

create table public.group_buffs (
  id bigint generated always as identity primary key,
  source_user uuid references public.profiles (id) on delete set null,
  achievement_id text not null,
  text text not null,
  mult real not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  unique (source_user, achievement_id)
);
create index group_buffs_expires on public.group_buffs (expires_at);

-- Tuning knobs (VISION §9), one row.
create table public.rules (
  id boolean primary key default true check (id),
  boost_mult real not null default 2,
  boost_minutes int not null default 10,
  boost_cooldown_minutes int not null default 30,
  online_window_seconds int not null default 120
);
insert into public.rules default values;

-- ---------------------------------------------------------------- lock down

alter table public.allowed_emails enable row level security;
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.summaries enable row level security;
alter table public.boosts enable row level security;
alter table public.group_buffs enable row level security;
alter table public.rules enable row level security;

revoke all on all tables in schema public from anon, authenticated;

-- ---------------------------------------------------------------- helpers

create function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.allowed_emails a
    where a.email = lower(auth.jwt() ->> 'email')
       or (a.email like '*@%' and lower(auth.jwt() ->> 'email') like '%' || substr(a.email, 2))
  );
$$;

create function public.require_member() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  if not public.is_member() then
    raise exception 'Not in the group' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

-- ---------------------------------------------------------------- saves

create function public.get_save() returns table (data text, save_version bigint)
language sql stable security definer set search_path = '' as $$
  select s.data, s.save_version from public.saves s where s.user_id = public.require_member();
$$;

-- Returns false (and stores nothing) when the cloud already has a newer save.
create function public.put_save(p_data text, p_version bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
  n int;
begin
  perform public.touch();
  insert into public.saves (user_id, data, save_version, updated_at)
  values (uid, p_data, p_version, now())
  on conflict (user_id) do update
    set data = excluded.data, save_version = excluded.save_version, updated_at = now()
    where public.saves.save_version <= excluded.save_version;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

-- ---------------------------------------------------------------- presence & social

-- Create/refresh my profile from the Google account and mark me online.
create function public.touch() returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
  meta jsonb := coalesce(auth.jwt() -> 'user_metadata', '{}'::jsonb);
begin
  insert into public.profiles (id, display_name, avatar_url, last_seen)
  values (
    uid,
    left(coalesce(meta ->> 'full_name', meta ->> 'name', split_part(auth.jwt() ->> 'email', '@', 1), 'Player'), 40),
    meta ->> 'avatar_url',
    now()
  )
  on conflict (id) do update
    set display_name = excluded.display_name, avatar_url = excluded.avatar_url, last_seen = now();
end;
$$;

-- One call per poll: publish my summary, then get friends, my boosts and group buffs.
create function public.heartbeat(p_summary jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
  r public.rules := (select x from public.rules x);
begin
  perform public.touch();
  if p_summary is not null then
    if length(p_summary::text) > 20000 then
      raise exception 'Summary too large' using errcode = '22001';
    end if;
    insert into public.summaries (user_id, summary, updated_at) values (uid, p_summary, now())
    on conflict (user_id) do update set summary = excluded.summary, updated_at = now();
  end if;

  return jsonb_build_object(
    'friends', coalesce((
      select jsonb_agg(f order by not (f ->> 'online')::boolean, lower(f ->> 'name'))
      from (
        select jsonb_build_object(
          'id', p.id,
          'name', p.display_name,
          'avatar_url', p.avatar_url,
          'online', p.last_seen >= now() - make_interval(secs => r.online_window_seconds),
          'boost_ready_at', (
            select nullif(greatest(max(b.created_at) + make_interval(mins => r.boost_cooldown_minutes), now()), now())
            from public.boosts b where b.from_user = uid and b.to_user = p.id
          ),
          'summary', coalesce(s.summary, '{}'::jsonb)
        ) as f
        from public.profiles p
        left join public.summaries s on s.user_id = p.id
        where p.id <> uid
      ) q
    ), '[]'::jsonb),
    'boosts', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', b.id, 'from_name', coalesce(p.display_name, 'A friend'), 'mult', b.mult, 'expires_at', b.expires_at
      ) order by b.expires_at)
      from public.boosts b left join public.profiles p on p.id = b.from_user
      where b.to_user = uid and b.expires_at > now()
    ), '[]'::jsonb),
    'group_buffs', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'source_name', coalesce(p.display_name, 'Someone'), 'text', g.text, 'mult', g.mult, 'expires_at', g.expires_at
      ) order by g.expires_at)
      from public.group_buffs g left join public.profiles p on p.id = g.source_user
      where g.expires_at > now()
    ), '[]'::jsonb)
  );
end;
$$;

-- High five: both players get the boost. The friend must be online. One high five per pair
-- per cooldown, whoever sends it (it inserts a row in each direction).
create function public.send_boost(p_to uuid) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
  r public.rules := (select x from public.rules x);
  target public.profiles;
  last_at timestamptz;
  expires timestamptz := now() + make_interval(mins => r.boost_minutes);
begin
  perform public.touch();
  if p_to = uid then
    raise exception 'You can''t boost yourself' using errcode = '22023';
  end if;
  select * into target from public.profiles where id = p_to;
  if not found then
    raise exception 'No such player' using errcode = 'P0002';
  end if;
  if target.last_seen < now() - make_interval(secs => r.online_window_seconds) then
    raise exception 'Your friend isn''t online' using errcode = '55000';
  end if;
  -- Serialize concurrent high fives from the same sender.
  perform pg_advisory_xact_lock(hashtext(uid::text));
  select max(created_at) into last_at from public.boosts where from_user = uid and to_user = p_to;
  if last_at is not null and last_at > now() - make_interval(mins => r.boost_cooldown_minutes) then
    raise exception 'Boost on cooldown' using errcode = '55000';
  end if;
  insert into public.boosts (from_user, to_user, mult, expires_at) values
    (uid, p_to, r.boost_mult, expires),
    (p_to, uid, r.boost_mult, expires);
  return expires;
end;
$$;

-- Achievement catalogue lives here so clients can't invent buffs. Returns true if it fired.
create function public.fire_group_buff(p_achievement text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
  stage int;
  n int;
begin
  perform public.touch();
  if p_achievement ~ '^villa_stage_([1-9]|1[0-2])$' then
    stage := substring(p_achievement from '(\d+)$')::int;
    insert into public.group_buffs (source_user, achievement_id, text, mult, expires_at)
    values (uid, p_achievement, 'built villa stage ' || stage, 1.25, now() + interval '24 hours')
    on conflict (source_user, achievement_id) do nothing;
  else
    raise exception 'Unknown achievement' using errcode = 'P0002';
  end if;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

-- New functions are executable by everyone by default; only expose the RPCs.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.is_member(), public.get_save(), public.put_save(text, bigint), public.touch(),
  public.heartbeat(jsonb), public.send_boost(uuid), public.fire_group_buff(text)
to authenticated;
