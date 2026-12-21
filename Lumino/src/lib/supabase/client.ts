import { createBrowserClient } from '@supabase/ssr';
import { getEnv } from '@/lib/env';

export function createSupabaseBrowserClient() {
  const env = getEnv();
  if (!env.isSupabaseConfigured) {
    throw new Error('Supabase environment variables are not configured.');
  }
  return createBrowserClient(env.supabaseUrl, env.supabaseAnonKey, {
    db: { schema: 'lumio' },
  });
}
