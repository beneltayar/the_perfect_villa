-- Phone notifications: when a friend builds a villa stage, everyone else's phones get a push.
--
--   * save_push / delete_push: a player turns notifications on or off for one device
--   * claim_stage_push: the notify-stage Edge Function (service role only) claims a fresh
--     stage buff once and gets the devices to send it to
--   * forget_push: the Edge Function drops devices the push service says are gone
--
-- Also: stage buffs now fire for every villa stage. The check stopped at stage 12, so
-- stages 13 and later never gave the group their +25%.

create or replace function public.fire_group_buff(p_achievement text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
  stage int;
  n int;
begin
  perform public.touch();
  if p_achievement ~ '^villa_stage_([1-9]|[12][0-9]|30)$' then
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

-- When the group was told about this buff by push (null: not yet).
alter table public.group_buffs add column pushed_at timestamptz;

create table public.push_subscriptions (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) <= 1000),
  user_id uuid not null references public.profiles (id) on delete cascade,
  p256dh text not null check (length(p256dh) between 80 and 100),
  auth text not null check (length(auth) between 16 and 30),
  created_at timestamptz not null default now()
);
create index push_subscriptions_user on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

-- This device wants pushes. A device that changes hands (another sign-in) moves with it.
create function public.save_push(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
begin
  perform public.touch();
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth) values (p_endpoint, uid, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = uid, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  -- Ten devices per player at most: the oldest go.
  delete from public.push_subscriptions
  where user_id = uid and endpoint not in (
    select endpoint from public.push_subscriptions where user_id = uid order by created_at desc limit 10
  );
end;
$$;

create function public.delete_push(p_endpoint text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := public.require_member();
begin
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id = uid;
end;
$$;

-- One push per stage buff, and only while it's fresh: returns who built which stage and every
-- other player's devices, or null if there's nothing to send.
create function public.claim_stage_push(p_user uuid, p_achievement text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  update public.group_buffs set pushed_at = now()
  where source_user = p_user and achievement_id = p_achievement and pushed_at is null
    and created_at > now() - interval '10 minutes';
  if not found then
    return null;
  end if;
  return jsonb_build_object(
    'name', (select coalesce(display_name, 'A friend') from public.profiles where id = p_user),
    'stage', substring(p_achievement from '(\d+)$')::int,
    'subscriptions', coalesce((
      select jsonb_agg(jsonb_build_object('endpoint', endpoint, 'keys', jsonb_build_object('p256dh', p256dh, 'auth', auth)))
      from public.push_subscriptions where user_id <> p_user
    ), '[]'::jsonb)
  );
end;
$$;

create function public.forget_push(p_endpoints text[]) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_subscriptions where endpoint = any(p_endpoints);
$$;

revoke execute on function public.save_push(text, text, text), public.delete_push(text),
  public.claim_stage_push(uuid, text), public.forget_push(text[]) from public, anon, authenticated;
grant execute on function public.save_push(text, text, text), public.delete_push(text) to authenticated;
grant execute on function public.claim_stage_push(uuid, text), public.forget_push(text[]) to service_role;
