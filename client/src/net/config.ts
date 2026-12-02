const env = import.meta.env;

export const SUPABASE_URL: string = (env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
export const SUPABASE_ANON_KEY: string = env.VITE_SUPABASE_ANON_KEY ?? '';

/** Online play (Google sign-in, cloud saves, friends) needs a Supabase project. */
export const ONLINE_CONFIGURED = !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
