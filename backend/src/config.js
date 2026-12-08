import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, ''),
  isProd: process.env.NODE_ENV === 'production',
};

export const isConfigured = Boolean(
  config.supabaseUrl &&
    config.supabaseAnonKey &&
    !config.supabaseUrl.includes('YOUR-PROJECT-ID') &&
    !config.supabaseAnonKey.includes('YOUR-ANON')
);
