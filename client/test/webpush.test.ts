import { describe, expect, it } from 'vitest';
import { b64uDecode, b64uEncode, encryptPayload, generateVapidKeys, vapidAuthorization } from '../../supabase/functions/_shared/webpush';

/** RFC 8291 Appendix A: the worked example of encrypting one push message. */
const RFC = {
  plaintext: 'V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24',
  asPublic: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
  asPrivate: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',
  uaPublic: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
  auth: 'BTBZMqHH6r4Tts7J_aSIgg',
  salt: 'DGv6ra1nlYgDCS1FRnbzlw',
  header: 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
  ciphertext: '8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ',
};

describe('web push', () => {
  it('encrypts exactly as the RFC 8291 example does', async () => {
    const body = await encryptPayload(
      b64uDecode(RFC.plaintext),
      { endpoint: 'https://push.example.net/x', keys: { p256dh: RFC.uaPublic, auth: RFC.auth } },
      { salt: b64uDecode(RFC.salt), serverKeys: { publicKey: b64uDecode(RFC.asPublic), privateKey: b64uDecode(RFC.asPrivate) } },
    );
    expect(b64uEncode(body.slice(0, 86))).toBe(RFC.header);
    expect(b64uEncode(body.slice(86))).toBe(RFC.ciphertext);
  });

  it('signs a VAPID token the push service can check with the public key', async () => {
    const keys = await generateVapidKeys();
    expect(b64uDecode(keys.publicKey)).toHaveLength(65);
    const header = await vapidAuthorization('https://fcm.googleapis.com/fcm/send/abc', keys, 'mailto:villa@example.com', 1_000_000_000_000);
    const [, jwt, k] = header.match(/^vapid t=([^,]+), k=(.+)$/)!;
    expect(k).toBe(keys.publicKey);
    const [h, c, sig] = jwt.split('.');
    expect(JSON.parse(atob(c.replace(/-/g, '+').replace(/_/g, '/')))).toEqual({ aud: 'https://fcm.googleapis.com', exp: 1_000_000_000 + 12 * 3600, sub: 'mailto:villa@example.com' });
    const pub = await crypto.subtle.importKey('raw', b64uDecode(keys.publicKey), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, b64uDecode(sig), new TextEncoder().encode(`${h}.${c}`));
    expect(ok).toBe(true);
  });
});
