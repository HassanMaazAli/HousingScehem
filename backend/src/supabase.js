
import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

// A fresh, stateless client per request.
export function createSupabase(accessToken = null) {
  const options = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  };

  // Pass the logged-in user's token so database RLS policies work.
  if (accessToken) {
    options.global = {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    };
  }

  return createClient(
    config.supabaseUrl,
    config.supabaseAnonKey,
    options
  );
}
