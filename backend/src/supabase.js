import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

// A fresh, stateless client per request so one user's session can never leak into another's.
export function createSupabase() {
  return createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
