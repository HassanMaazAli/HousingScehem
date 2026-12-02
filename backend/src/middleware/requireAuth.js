import { createSupabase } from '../supabase.js';
import { ACCESS_COOKIE, REFRESH_COOKIE, setAuthCookies, clearAuthCookies } from '../cookies.js';

// Protects private routes. Verifies the access token with Supabase and, if it has
// expired, silently refreshes the session using the refresh token cookie.
export async function requireAuth(req, res, next) {
  const accessToken = req.cookies?.[ACCESS_COOKIE];
  const refreshToken = req.cookies?.[REFRESH_COOKIE];

  try {
    const supabase = createSupabase();

    if (accessToken) {
      const { data, error } = await supabase.auth.getUser(accessToken);
      if (!error && data?.user) {
        req.user = data.user;
        req.accessToken = accessToken;
        req.refreshToken = refreshToken;
        return next();
      }
    }

    if (refreshToken) {
      const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
      if (!error && data?.session && data?.user) {
        setAuthCookies(res, data.session);
        req.user = data.user;
        req.accessToken = data.session.access_token;
        req.refreshToken = data.session.refresh_token;
        return next();
      }
    }

    clearAuthCookies(res);
    return res.status(401).json({ message: 'You are not logged in.' });
  } catch (err) {
    console.error('[requireAuth]', err?.message || err);
    return res.status(502).json({ message: 'Could not verify your session. Please try again.' });
  }
}
