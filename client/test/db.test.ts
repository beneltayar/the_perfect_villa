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
  });

  it('supports *@domain entries for local dev', async () => {
    await db.exec(`insert into public.allowed_emails values ('*@gmail.com')`);
    expect(await err(as('stranger', 'select public.heartbeat(null)'))).toBe('');
  });
});
