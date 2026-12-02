
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { createSupabase } from '../supabase.js';
import { sendError } from '../errors.js';
import { setAuthCookies, clearAuthCookies, publicUser } from '../cookies.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { checkName, checkEmail, checkNewPassword, firstError } from '../validation.js';

const router = Router();

// Rate limiter for login, signup and password reset.
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts. Please try again later.'
  },
});

// Separate rate limiter for Forgot Password.
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many password reset requests. Please wait 15 minutes.'
  },
});

const bad = (res, message) => res.status(400).json({ message });
const s = (v) => (typeof v === 'string' ? v : '');

/* ----------------------------- SIGN UP ----------------------------- */

router.post('/signup', strictLimiter, async (req, res) => {
  const { fullName, email, password } = req.body || {};

  const problem = firstError(
    checkName(fullName),
    checkEmail(email),
    checkNewPassword(password)
  );

  if (problem) return bad(res, problem);

  try {
    const supabase = createSupabase();

    const { data, error } = await supabase.auth.signUp({
      email: s(email).trim(),
      password: s(password),
      options: {
        data: { full_name: s(fullName).trim() },
        emailRedirectTo: `${config.frontendUrl}/login`,
      },
    });

    if (error) {
      console.error('[SUPABASE SIGNUP ERROR]', error);
      return sendError(res, error);
    }

    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return res.status(409).json({
        message: 'An account with this email already exists. Try logging in instead.'
      });
    }

    if (data.session) {
      setAuthCookies(res, data.session);

      return res.status(201).json({
        needsEmailConfirmation: false,
        user: publicUser(data.user)
      });
    }

    return res.status(201).json({
      needsEmailConfirmation: true,
      message: 'Account created. Please check your email to confirm your address.'
    });

  } catch (err) {
    console.error('[SIGNUP ERROR]', err);
    return sendError(res, err);
  }
});

/* ------------------------------ LOGIN ------------------------------ */

router.post('/login', strictLimiter, async (req, res) => {
  const { email, password } = req.body || {};

  if (checkEmail(email)) return bad(res, checkEmail(email));
  if (!s(password)) return bad(res, 'Password is required.');

  try {
    const supabase = createSupabase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: s(email).trim(),
      password: s(password),
    });

    if (error) {
      console.error('[SUPABASE LOGIN ERROR]', error);
      return sendError(res, error);
    }

    setAuthCookies(res, data.session);

    return res.json({
      user: publicUser(data.user)
    });

  } catch (err) {
    console.error('[LOGIN ERROR]', err);
    return sendError(res, err);
  }
});

/* ----------------------------- LOGOUT ------------------------------ */

router.post('/logout', async (req, res) => {
  const {
    hs_access_token: access,
    hs_refresh_token: refresh
  } = req.cookies || {};

  if (access && refresh) {
    try {
      const supabase = createSupabase();

      const { error } = await supabase.auth.setSession({
        access_token: access,
        refresh_token: refresh
      });

      if (!error) await supabase.auth.signOut();

    } catch (err) {
      console.error('[LOGOUT ERROR]', err?.message || err);
    }
  }

  clearAuthCookies(res);

  return res.json({
    message: 'Logged out.'
  });
});

/* --------------------------- CURRENT USER ------------------------- */

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: publicUser(req.user)
  });
});

/* ------------------------- FORGOT PASSWORD ------------------------- */

router.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
  const { email } = req.body || {};

  if (checkEmail(email)) {
    return bad(res, checkEmail(email));
  }

  try {
    const supabase = createSupabase();

    const { error } = await supabase.auth.resetPasswordForEmail(
      s(email).trim(),
      {
        redirectTo: `${config.frontendUrl}/reset-password`,
      }
    );

    if (error) {
      console.error('[SUPABASE RESET ERROR]', {
        message: error.message,
        status: error.status,
        code: error.code
      });

      return sendError(res, error);
    }

    return res.json({
      message: 'If an account exists for this email, a reset link has been sent.'
    });

  } catch (err) {
    console.error('[FORGOT PASSWORD ERROR]', err);

    return sendError(res, err);
  }
});

/* ------------------------- RESET PASSWORD ------------------------- */

router.post('/reset-password', strictLimiter, async (req, res) => {
  const { accessToken, refreshToken, password } = req.body || {};

  if (!s(accessToken) || !s(refreshToken)) {
    return res.status(401).json({
      message: 'This reset link is invalid or has expired. Please request a new one.'
    });
  }

  const problem = checkNewPassword(password);

  if (problem) return bad(res, problem);

  try {
    const supabase = createSupabase();

    const { error: sessionError } = await supabase.auth.setSession({
      access_token: s(accessToken),
      refresh_token: s(refreshToken),
    });

    if (sessionError) {
      console.error('[RESET SESSION ERROR]', sessionError);

      return res.status(401).json({
        message: 'This reset link is invalid or has expired. Please request a new one.'
      });
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: s(password)
    });

    if (updateError) {
      console.error('[PASSWORD UPDATE ERROR]', updateError);
      return sendError(res, updateError);
    }

    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('[RESET SIGNOUT ERROR]', err?.message || err);
    }

    clearAuthCookies(res);

    return res.json({
      message: 'Password updated successfully.'
    });

  } catch (err) {
    console.error('[RESET PASSWORD ERROR]', err);

    return sendError(res, err);
  }
});

export default router;
