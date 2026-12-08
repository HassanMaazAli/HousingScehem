import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

// Standard user-scoped client (respects RLS)
export function createSupabase(accessToken = null) {
  const options = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  };

  if (accessToken) {
    options.global = {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    };
  }

  return createClient(config.supabaseUrl, config.supabaseAnonKey, options);
}

// Privileged admin client (bypasses RLS, unlocks auth.admin.*)
export function createSupabaseAdmin() {
  if (!config.supabaseServiceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is missing in environment variables.');
  }

  return createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}