/**
 * Web Push with nothing but WebCrypto, so it runs the same in a Supabase Edge Function (Deno) and
 * in the client's tests (Node): VAPID sign-in (RFC 8292) and aes128gcm payload encryption (RFC 8291).
 */

const te = new TextEncoder();

/** Bytes on a plain ArrayBuffer, which is what WebCrypto and fetch take. */
type Bytes = Uint8Array<ArrayBuffer>;

export function b64uEncode(bytes: Bytes): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64uDecode(s: string): Bytes {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

const concat = (...parts: Bytes[]): Bytes => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) {
    out.set(p, i);
    i += p.length;
  }
  return out;
};

async function hmac(key: Bytes, data: Bytes): Promise<Bytes> {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

/** A P-256 key as a JWK, from its uncompressed public point (65 bytes) and, for a private key, d. */
const p256Jwk = (pub: Bytes, d?: Bytes): JsonWebKey => ({
  kty: 'EC',
  crv: 'P-256',
  x: b64uEncode(pub.slice(1, 33)),
  y: b64uEncode(pub.slice(33, 65)),
  ...(d ? { d: b64uEncode(d) } : {}),
});

/** VAPID keys: the uncompressed public point and the private scalar, both base64url. */
export interface VapidKeys {
  publicKey: string;
  privateKey: string;
}

export async function generateVapidKeys(): Promise<VapidKeys> {
  const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  return { publicKey: b64uEncode(pub), privateKey: jwk.d! };
}

/** The Authorization header for one push service (RFC 8292): a signed JWT and the public key. */
export async function vapidAuthorization(endpoint: string, keys: VapidKeys, subject: string, now = Date.now()): Promise<string> {
  const key = await crypto.subtle.importKey('jwk', p256Jwk(b64uDecode(keys.publicKey), b64uDecode(keys.privateKey)), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const part = (o: object) => b64uEncode(te.encode(JSON.stringify(o)));
  const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject })}`;
  // WebCrypto signs ECDSA as r || s, which is exactly what a JWS ES256 signature is.
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(unsigned)));
  return `vapid t=${unsigned}.${b64uEncode(sig)}, k=${keys.publicKey}`;
}

export interface PushSubscriptionKeys {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

/** Test hooks: a fixed salt and application-server key pair (RFC 8291 Appendix A). */
export interface EncryptOptions {
  salt?: Bytes;
  serverKeys?: { publicKey: Bytes; privateKey: Bytes };
}

const RECORD_SIZE = 4096;

/** Encrypt a payload for one subscription (RFC 8291, aes128gcm): the whole request body. */
export async function encryptPayload(plaintext: Bytes, sub: PushSubscriptionKeys, opts: EncryptOptions = {}): Promise<Bytes> {
  const uaPublic = b64uDecode(sub.keys.p256dh);
  const authSecret = b64uDecode(sub.keys.auth);
  const salt = opts.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const ecdh = { name: 'ECDH', namedCurve: 'P-256' } as const;
  let asPublic: Bytes;
  let asPrivate: CryptoKey;
  if (opts.serverKeys) {
    asPublic = opts.serverKeys.publicKey;
    asPrivate = await crypto.subtle.importKey('jwk', p256Jwk(asPublic, opts.serverKeys.privateKey), ecdh, false, ['deriveBits']);
  } else {
    const pair = (await crypto.subtle.generateKey(ecdh, true, ['deriveBits'])) as CryptoKeyPair;
    asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
    asPrivate = pair.privateKey;
  }
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, ecdh, false, []);
  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, asPrivate, 256));
  // HKDF with SHA-256, written out: each output here is one block or less.
  const prkKey = await hmac(authSecret, ecdhSecret);
  const ikm = await hmac(prkKey, concat(te.encode('WebPush: info\0'), uaPublic, asPublic, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(te.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(te.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  // One record, so the padding delimiter is 0x02 (last record).
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, concat(plaintext, new Uint8Array([2]))));
  const header = new Uint8Array(21);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, RECORD_SIZE);
  header[20] = asPublic.length;
  return concat(header, asPublic, cipher);
}

/** Send one push. Returns the push service's HTTP status (404 or 410: the subscription is gone). */
export async function sendPush(sub: PushSubscriptionKeys, payload: string, keys: VapidKeys, subject: string, ttlSec = 24 * 3600): Promise<number> {
  const body = await encryptPayload(te.encode(payload), sub);
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: await vapidAuthorization(sub.endpoint, keys, subject),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(ttlSec),
      Urgency: 'normal',
    },
    body,
  });
  await res.body?.cancel();
  return res.status;
}
