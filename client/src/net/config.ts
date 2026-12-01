const env = import.meta.env;

export const API_URL: string = (env.VITE_API_URL ?? '').replace(/\/$/, '');
export const SUPABASE_URL: string = env.VITE_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY: string = env.VITE_SUPABASE_ANON_KEY ?? '';
/** Local development: sign in with any name against a server running in DEV_MODE. */
export const DEV_AUTH = env.VITE_DEV_AUTH === '1';

export const GOOGLE_CONFIGURED = !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
export const ONLINE_CONFIGURED = !!API_URL && (DEV_AUTH || GOOGLE_CONFIGURED);
