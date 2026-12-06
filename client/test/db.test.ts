/**
 * Runs the Supabase migration on an in-process Postgres (PGlite) with a stubbed `auth`
 * schema, then exercises the RPCs as different signed-in users.
 */
import { PGlite } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it } from 'vitest';

const MIGRATIONS = fileURLToPath(new URL('../../supabase/migrations/', import.meta.url));

const AUTH_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  create table auth.users (id uuid primary key, email text);
  create function auth.jwt() returns jsonb language sql stable as
    $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
`;

const USERS = {
  benel: { id: '00000000-0000-0000-0000-00000000000b', email: 'benel@gmail.com' },
  skuchi: { id: '00000000-0000-0000-0000-00000000000c', email: 'skuchi@gmail.com' },
  stranger: { id: '00000000-0000-0000-0000-00000000000d', email: 'nope@gmail.com' },
};
type Who = keyof typeof USERS;

let db: PGlite;

async function as<T = any>(who: Who, sql: string, params: unknown[] = []): Promise<T[]> {
  const u = USERS[who];
  const claims = JSON.stringify({ sub: u.id, email: u.email, user_metadata: { full_name: who } });
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [claims]);
  await db.exec('set role authenticated');
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec('reset role');
  }
}

/** As the Edge Functions run: the service role, no user. */
async function asService<T = any>(sql: string, params: unknown[] = []): Promise<T[]> {
  await db.exec('set role service_role');
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec('reset role');
  }
}

const err = (p: Promise<unknown>) => p.then(() => '', (e: Error) => e.message);

beforeEach(async () => {
  db = new PGlite();
  await db.exec(AUTH_STUB);
  for (const f of readdirSync(MIGRATIONS).sort()) await db.exec(readFileSync(join(MIGRATIONS, f), 'utf8'));
  for (const u of Object.values(USERS)) await db.query('insert into auth.users values ($1, $2)', [u.id, u.email]);
  await db.exec(`insert into public.allowed_emails values ('benel@gmail.com'), ('skuchi@gmail.com')`);
});

describe('supabase rpc', () => {
  it('keeps strangers out', async () => {
    expect(await err(as('stranger', 'select public.heartbeat(null)'))).toMatch('Not in the group');
    expect(await err(as('benel', 'select * from public.saves'))).toMatch('permission denied');
    expect(await err(as('benel', 'select public.require_member()'))).toMatch('permission denied');
  });

  it('only saves over the copy this device last saw', async () => {
    const put = (data: string, v: number, base: number) => as('benel', 'select public.put_save_from($1, $2, $3) as ok', [data, v, base]);
    expect((await as('benel', 'select public.save_version() as v'))[0].v).toBe(null);
    expect((await put('pc', 10, 0))[0].ok).toBe(true);
    expect((await put('phone', 20, 10))[0].ok).toBe(true);
    // The PC still thinks the cloud is at 10: it must not overwrite the phone's progress.
    expect((await put('stale pc', 30, 10))[0].ok).toBe(false);
    expect(await as('benel', 'select * from public.get_save()')).toEqual([{ data: 'phone', save_version: 20 }]);
    expect((await as('benel', 'select public.save_version() as v'))[0].v).toBe(20);
    expect(await err(as('stranger', 'select public.save_version()'))).toMatch('Not in the group');
  });

  it('stores saves and refuses older versions', async () => {
    expect((await as('benel', 'select public.put_save($1, $2) as ok', ['A', 10]))[0].ok).toBe(true);
    expect((await as('benel', 'select public.put_save($1, $2) as ok', ['old', 5]))[0].ok).toBe(false);
    expect(await as('benel', 'select * from public.get_save()')).toEqual([{ data: 'A', save_version: 10 }]);
    expect(await as('skuchi', 'select * from public.get_save()')).toEqual([]);
  });

  it('lists friends with summaries and online state', async () => {
    await as('skuchi', 'select public.heartbeat($1)', [{ hubLevel: 2 }]);
    const [{ heartbeat: hb }] = await as('benel', 'select public.heartbeat($1)', [{ hubLevel: 1 }]);
    expect(hb.friends).toHaveLength(1);
    expect(hb.friends[0]).toMatchObject({ name: 'skuchi', online: true, boost_ready_at: null, summary: { hubLevel: 2 } });
  });

  it('high fives boost both players, then cool down', async () => {
    await as('benel', 'select public.touch()');
    await as('skuchi', 'select public.touch()');
    await as('benel', 'select public.send_boost($1)', [USERS.skuchi.id]);
    expect(await err(as('benel', 'select public.send_boost($1)', [USERS.skuchi.id]))).toMatch('cooldown');
    const [{ heartbeat: b }] = await as('benel', 'select public.heartbeat(null)');
    const [{ heartbeat: s }] = await as('skuchi', 'select public.heartbeat(null)');
    expect(b.boosts).toHaveLength(1);
    expect(s.boosts[0]).toMatchObject({ from_name: 'benel', mult: 2 });
    expect(b.friends[0].boost_ready_at).not.toBeNull();
    // A high five is mutual: Skuchi can't immediately send one back.
    expect(await err(as('skuchi', 'select public.send_boost($1)', [USERS.benel.id]))).toMatch('cooldown');
    expect(s.friends[0].boost_ready_at).not.toBeNull();
  });

  it('only boosts online friends', async () => {
    await as('benel', 'select public.touch()');
    await as('skuchi', 'select public.touch()');
    await db.query(`update public.profiles set last_seen = now() - interval '10 minutes' where id = $1`, [USERS.skuchi.id]);
    expect(await err(as('benel', 'select public.send_boost($1)', [USERS.skuchi.id]))).toMatch('online');
  });

  it('fires each group buff once per player', async () => {
    expect((await as('benel', `select public.fire_group_buff('villa_stage_1') as ok`))[0].ok).toBe(true);
    expect((await as('benel', `select public.fire_group_buff('villa_stage_1') as ok`))[0].ok).toBe(false);
    expect(await err(as('benel', `select public.fire_group_buff('free_money')`))).toMatch('Unknown');
    const [{ heartbeat: s }] = await as('skuchi', 'select public.heartbeat(null)');
    expect(s.group_buffs[0]).toMatchObject({ source_name: 'benel', text: 'built villa stage 1', mult: 1.25 });
    // Every stage fires one, not just the first twelve.
    expect((await as('benel', `select public.fire_group_buff('villa_stage_15') as ok`))[0].ok).toBe(true);
    expect(await err(as('benel', `select public.fire_group_buff('villa_stage_31')`))).toMatch('Unknown');
  });

  it('pushes a fresh stage to every other player once', async () => {
    const dev = (n: string) => [`https://push.example.net/${n}`, 'B' + 'x'.repeat(86), 'a'.repeat(22)];
    await as('benel', 'select public.save_push($1, $2, $3)', dev('benel-phone'));
    await as('skuchi', 'select public.save_push($1, $2, $3)', dev('skuchi-phone'));
    expect(await err(as('stranger', 'select public.save_push($1, $2, $3)', dev('x')))).toMatch('Not in the group');
    expect(await err(as('skuchi', `select public.save_push('http://insecure', $1, $2)`, dev('x').slice(1)))).toMatch('check');
    // Only the service role claims, and only a stage buff that exists.
    const claim = () => asService(`select public.claim_stage_push($1, 'villa_stage_2') as c`, [USERS.skuchi.id]);
    expect(await err(as('skuchi', `select public.claim_stage_push($1, 'villa_stage_2')`, [USERS.skuchi.id]))).toMatch('permission denied');
    expect((await claim())[0].c).toBe(null);
    await as('skuchi', `select public.fire_group_buff('villa_stage_2')`);
    expect((await claim())[0].c).toEqual({
      name: 'skuchi',
      stage: 2,
      subscriptions: [{ endpoint: 'https://push.example.net/benel-phone', keys: { p256dh: dev('')[1], auth: dev('')[2] } }],
    });
    expect((await claim())[0].c).toBe(null);
    // Turning it off only touches your own device; a gone device is forgotten.
    await as('skuchi', 'select public.delete_push($1)', ['https://push.example.net/benel-phone']);
    expect((await db.query('select count(*)::int as n from public.push_subscriptions')).rows).toEqual([{ n: 2 }]);
    await asService('select public.forget_push($1)', [['https://push.example.net/benel-phone']]);
    await as('skuchi', 'select public.delete_push($1)', ['https://push.example.net/skuchi-phone']);
    expect((await db.query('select count(*)::int as n from public.push_subscriptions')).rows).toEqual([{ n: 0 }]);
  });

  it('logs progress once per milestone and keeps it private', async () => {
    const e = (key: string, n: number, t: number | null, playSec: number | null) => ({ key, kind: n ? 'stage' : 'start', n, label: key, t, playSec, awaySec: 0 });
    const first = [e('start', 0, 0, 0), e('stage:1', 1, 3_600_000, 1800)];
    expect((await as('benel', 'select public.log_progress($1) as n', [JSON.stringify(first)]))[0].n).toBe(2);
    const again = [e('stage:1', 1, 9_999_999, 9999), e('stage:2', 2, 7_200_000, 5400)];
    expect((await as('benel', 'select public.log_progress($1) as n', [JSON.stringify(again)]))[0].n).toBe(1);
    expect(await err(as('benel', 'select * from public.progress_log'))).toMatch('permission denied');
    expect(await err(as('benel', 'select * from public.stage_times'))).toMatch('permission denied');
    expect(await err(as('stranger', `select public.log_progress('[]')`))).toMatch('Not in the group');
    const rows = (await db.query<any>('select stage, play_hours, stage_play_hours, stage_wall_hours from public.stage_times order by stage')).rows;
    expect(rows.map((r) => [r.stage, Number(r.play_hours), r.stage_play_hours === null ? null : Number(r.stage_play_hours), r.stage_wall_hours === null ? null : Number(r.stage_wall_hours)])).toEqual([
      [0, 0, null, null],
      [1, 0.5, 0.5, 1],
      [2, 1.5, 1, 1],
    ]);
  });

  it('tracks play sessions, and a session belongs to one player', async () => {
    const id = '11111111-1111-1111-1111-111111111111';
    await as('benel', 'select public.ping_session($1, $2)', [id, 100]);
    await db.query(`update public.play_sessions set started_at = now() - interval '30 minutes'`);
    await as('benel', 'select public.ping_session($1, $2)', [id, 1900]);
    await as('skuchi', 'select public.ping_session($1, $2)', [id, 99999]);
    const [row] = (await db.query<any>('select user_id, play_sec_start, play_sec_end from public.play_sessions')).rows;
    expect(row).toEqual({ user_id: USERS.benel.id, play_sec_start: 100, play_sec_end: 1900 });
    const [day] = (await db.query<any>('select player, sessions, online_hours, play_hours from public.daily_play')).rows;
    expect(day.player).toBe('benel');
    expect(Number(day.sessions)).toBe(1);
    expect(Number(day.online_hours)).toBeCloseTo(0.5, 1);
    expect(Number(day.play_hours)).toBe(0.5);
  });

  it('supports *@domain entries for local dev', async () => {
    await db.exec(`insert into public.allowed_emails values ('*@gmail.com')`);
    expect(await err(as('stranger', 'select public.heartbeat(null)'))).toBe('');
  });
});
