-- Progression log and play sessions, for graphing how long each stage took and how long people play.
--
--   * progress_log:  one row per milestone per player (the start, each villa stage, each game and tier
--                    it unlocks) with the date, active play time and time away at that moment.
--                    The client logs these in the save and uploads new ones (log_progress).
--   * play_sessions: one row per stretch of play with the tab visible; the client pings it every
--                    poll (ping_session) and starts a new one after a few minutes without pings.
--   * stage_times, daily_play: views for graphing in the SQL editor (not exposed to clients).

create table public.progress_log (
  user_id uuid not null references public.profiles (id) on delete cascade,
  key text not null check (length(key) between 1 and 40),
  kind text not null check (kind in ('start', 'stage', 'game', 'tier')),
  n int,
  game text check (length(game) <= 20),
  label text not null check (length(label) <= 80),
  -- When it happened, and the player's active play / time away by then (null when unknown,
  -- e.g. stages built before the log existed).
  at timestamptz,
  play_sec int check (play_sec >= 0),
  away_sec int check (away_sec >= 0),
  logged_at timestamptz not null default now(),
  primary key (user_id, key)
);

create table public.play_sessions (
  id uuid primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  started_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  -- The save's active play time at the first and latest ping.
  play_sec_start int not null check (play_sec_start >= 0),
  play_sec_end int not null check (play_sec_end >= 0)
);
create index play_sessions_user_started on public.play_sessions (user_id, started_at);

alter table public.progress_log enable row level security;
alter table public.play_sessions enable row level security;
revoke all on public.progress_log, public.play_sessions from anon, authenticated;

-- Record milestones. Entries already logged are left alone (the first report wins).
-- Returns how many were new.
create function public.log_progress(p_entries jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
  n int;
begin
  perform public.touch();
  if jsonb_typeof(p_entries) <> 'array' or jsonb_array_length(p_entries) > 100 then
    raise exception 'Bad progress entries' using errcode = '22023';
  end if;
  insert into public.progress_log (user_id, key, kind, n, game, label, at, play_sec, away_sec)
  select uid, e ->> 'key', e ->> 'kind', (e ->> 'n')::int, e ->> 'game', e ->> 'label',
         to_timestamp((e ->> 't')::double precision / 1000), (e ->> 'playSec')::int, (e ->> 'awaySec')::int
  from jsonb_array_elements(p_entries) e
  on conflict (user_id, key) do nothing;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Keep a play session alive (creating it on the first ping). A session id belongs to one player.
create function public.ping_session(p_session uuid, p_play_sec int) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
begin
  perform public.touch();
  if p_play_sec is null or p_play_sec < 0 then
    raise exception 'Bad play time' using errcode = '22023';
  end if;
  insert into public.play_sessions (id, user_id, play_sec_start, play_sec_end)
  values (p_session, uid, p_play_sec, p_play_sec)
  on conflict (id) do update
    set last_seen = now(), play_sec_end = greatest(public.play_sessions.play_sec_end, excluded.play_sec_end)
    where public.play_sessions.user_id = uid;
end;
$$;

revoke execute on function public.log_progress(jsonb), public.ping_session(uuid, int) from public, anon, authenticated;
grant execute on function public.log_progress(jsonb), public.ping_session(uuid, int) to authenticated;

-- ---------------------------------------------------------------- views for graphs (SQL editor only)

-- Each villa stage per player: when, total play time by then, and how long that stage took.
create view public.stage_times with (security_invoker = true) as
select
  p.display_name as player,
  l.n as stage,
  l.label,
  l.at,
  round(l.play_sec / 3600.0, 2) as play_hours,
  round((l.play_sec - lag(l.play_sec) over w) / 3600.0, 2) as stage_play_hours,
  round(extract(epoch from l.at - lag(l.at) over w) / 3600.0, 2) as stage_wall_hours,
  round(l.away_sec / 3600.0, 2) as away_hours
from public.progress_log l
join public.profiles p on p.id = l.user_id
where l.kind in ('start', 'stage')
window w as (partition by l.user_id order by l.n);

-- Online time per player per day (from play sessions).
create view public.daily_play with (security_invoker = true) as
select
  p.display_name as player,
  date_trunc('day', s.started_at)::date as day,
  count(*) as sessions,
  round(sum(extract(epoch from s.last_seen - s.started_at)) / 3600.0, 2) as online_hours,
  round(sum(s.play_sec_end - s.play_sec_start) / 3600.0, 2) as play_hours
from public.play_sessions s
join public.profiles p on p.id = s.user_id
group by 1, 2;

revoke all on public.stage_times, public.daily_play from anon, authenticated;
