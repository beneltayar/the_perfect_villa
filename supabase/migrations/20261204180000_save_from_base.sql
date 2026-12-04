-- Saves from several devices.
--
-- put_save let the newest timestamp win, so a tab left open on one device kept overwriting the
-- progress made on another (and each device only read the cloud save when it loaded). Now a
-- device saves with put_save_from, which only writes while the cloud still holds the copy that
-- device last saw (p_base). If another device saved in between, nothing is stored and the
-- device loads the newer save first. save_version() lets a device check that cheaply.
--
-- put_save stays for clients that haven't reloaded since this shipped.

create function public.put_save_from(p_data text, p_version bigint, p_base bigint) returns boolean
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
    where public.saves.save_version = p_base;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

create function public.save_version() returns bigint
language sql stable security definer set search_path = '' as $$
  select s.save_version from public.saves s where s.user_id = public.require_member();
$$;

revoke execute on function public.put_save_from(text, bigint, bigint), public.save_version() from public, anon, authenticated;
grant execute on function public.put_save_from(text, bigint, bigint), public.save_version() to authenticated;
