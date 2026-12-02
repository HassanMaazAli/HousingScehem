import { config } from './config.js';

export const ACCESS_COOKIE = 'hs_access_token';
export const REFRESH_COOKIE = 'hs_refresh_token';

const base = {
  httpOnly: true, // JavaScript in the browser can never read these tokens
  sameSite: 'lax',
  secure: config.isProd,
  path: '/',
};

export function setAuthCookies(res, session) {
  res.cookie(ACCESS_COOKIE, session.access_token, {
    ...base,
    maxAge: (session.expires_in || 3600) * 1000,
  });
  res.cookie(REFRESH_COOKIE, session.refresh_token, {
    ...base,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, base);
  res.clearCookie(REFRESH_COOKIE, base);
}

export function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.user_metadata?.full_name || null,
    emailConfirmed: Boolean(user.email_confirmed_at),
  };
}
