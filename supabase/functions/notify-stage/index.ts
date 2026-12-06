// notify-stage: a player just built a villa stage; push it to every other player's phone.
//
// The client calls this right after fire_group_buff fires the stage's group buff. It's signed in
// as that player; claim_stage_push makes sure each stage is pushed once, and only while fresh.
//
// Secrets (Supabase dashboard → Edge Functions → Secrets, never in the repo):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY  from `npx tsx scripts/vapid-keys.ts` in client/
//   VAPID_SUBJECT                        a contact, e.g. mailto:you@example.com
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { sendPush, type PushSubscriptionKeys } from '../_shared/webpush.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

interface Claim {
  name: string;
  stage: number;
  subscriptions: PushSubscriptionKeys[];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: who, error: authError } = await admin.auth.getUser(token);
    if (authError || !who.user) return json({ error: 'Not signed in' }, 401);
    const { achievement, stageName } = (await req.json()) as { achievement?: unknown; stageName?: unknown };
    const { data, error } = await admin.rpc('claim_stage_push', { p_user: who.user.id, p_achievement: String(achievement ?? '') });
    if (error) throw error;
    const claim = data as Claim | null;
    if (!claim) return json({ sent: 0 });

    // The stage's name comes from the builder's client; keep it short and plain.
    const name = typeof stageName === 'string' ? stageName.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60) : '';
    const payload = JSON.stringify({
      title: `🏗️ ${claim.name} built ${name || `villa stage ${claim.stage}`}`,
      body: `Villa stage ${claim.stage}. Everyone gets +25% Villa Coins for 24 hours.`,
      tag: `stage-${who.user.id}-${claim.stage}`,
    });
    const keys = { publicKey: Deno.env.get('VAPID_PUBLIC_KEY')!, privateKey: Deno.env.get('VAPID_PRIVATE_KEY')! };
    const subject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:villa@example.com';
    const results = await Promise.allSettled(claim.subscriptions.map((s) => sendPush(s, payload, keys, subject)));
    const gone = claim.subscriptions.filter((_, i) => {
      const r = results[i];
      return r.status === 'fulfilled' && (r.value === 404 || r.value === 410);
    });
    if (gone.length) await admin.rpc('forget_push', { p_endpoints: gone.map((s) => s.endpoint) });
    const sent = results.filter((r) => r.status === 'fulfilled' && r.value >= 200 && r.value < 300).length;
    return json({ sent, failed: claim.subscriptions.length - sent - gone.length, gone: gone.length });
  } catch (e) {
    return json({ error: String(e instanceof Error ? e.message : e) }, 500);
  }
});
