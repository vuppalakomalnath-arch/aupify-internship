export interface AppEnv {
  appUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  isSupabaseConfigured: boolean;
  codeRunnerConfigured: boolean;
  paymentMode: 'demo' | 'live';
}

export function getEnv(): AppEnv {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim();
  const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
  const codeRunnerUrl = (process.env.CODE_RUNNER_URL ?? '').trim();
  const paymentMode = process.env.PAYMENT_MODE === 'live' ? 'live' : 'demo';

  return {
    appUrl: (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').trim(),
    supabaseUrl,
    supabaseAnonKey,
    isSupabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
    codeRunnerConfigured: Boolean(codeRunnerUrl),
    paymentMode,
  };
}
