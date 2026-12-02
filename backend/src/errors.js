// Converts Supabase errors into { status, message } pairs that are safe to show users.
export function mapSupabaseError(error) {
  if (!error) return { status: 500, message: 'Something went wrong. Please try again.' };

  const code = String(error.code || '').toLowerCase();
  const message = String(error.message || '').toLowerCase();
  const status = Number(error.status) || 0;

  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) {
    return { status: 401, message: 'Incorrect email or password. Please try again.' };
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return { status: 403, message: 'Your email is not verified yet. Please check your inbox and click the confirmation link.' };
  }
  if (code === 'user_already_exists' || message.includes('already registered') || message.includes('already been registered')) {
    return { status: 409, message: 'An account with this email already exists. Try logging in instead.' };
  }
  if (code === 'weak_password' || message.includes('password should be')) {
    return { status: 400, message: 'Password is too weak. Please choose a stronger password.' };
  }
  if (code === 'same_password' || message.includes('different from the old password')) {
    return { status: 422, message: 'Your new password must be different from your old password.' };
  }
  if (status === 429 || code.includes('rate_limit') || message.includes('rate limit') || message.includes('too many')) {
    return { status: 429, message: 'Too many attempts. Please wait a few minutes and try again.' };
  }
  if (code === 'signup_disabled' || (message.includes('signup') && message.includes('disabled'))) {
    return { status: 403, message: 'New sign-ups are currently disabled.' };
  }
  if (code === 'validation_failed' || message.includes('invalid email') || message.includes('unable to validate email')) {
    return { status: 400, message: 'Please enter a valid email address.' };
  }
  if (
    code === 'session_not_found' ||
    code === 'bad_jwt' ||
    message.includes('jwt') ||
    message.includes('session missing') ||
    message.includes('invalid refresh token') ||
    message.includes('otp_expired')
  ) {
    return { status: 401, message: 'Your session or reset link is invalid or has expired. Please try again.' };
  }
  if (status === 0 || message.includes('fetch failed') || error.name === 'AuthRetryableFetchError') {
    return { status: 502, message: 'Could not reach the authentication service. Please try again shortly.' };
  }
  if (status >= 400 && status < 500) {
    return { status, message: error.message || 'Request could not be completed.' };
  }
  return { status: 500, message: 'Something went wrong on the server. Please try again.' };
}

export function sendError(res, error) {
  const { status, message } = mapSupabaseError(error);
  if (status >= 500) console.error('[auth error]', error?.message || error);
  return res.status(status).json({ message });
}
