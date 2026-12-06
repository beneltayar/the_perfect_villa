/**
 * Make a VAPID key pair for phone notifications. Run it yourself, once: `npx tsx scripts/vapid-keys.ts`.
 * The public key goes in the client build (VITE_VAPID_PUBLIC_KEY) and in the notify-stage secrets;
 * the private key goes ONLY in the Supabase Edge Function secrets. Never commit or share it.
 */
import { generateVapidKeys } from '../../supabase/functions/_shared/webpush';

const keys = await generateVapidKeys();
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
