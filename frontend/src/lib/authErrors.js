// Turns Supabase / network errors into friendly messages.
export function friendlyAuthError(error) {
  if (!error) return 'Something went wrong. Please try again.';

  const message = String(error.message || error).toLowerCase();
  const status = error.status;

  if (message.includes('failed to fetch') || message.includes('networkerror') || message.includes('network request failed')) {
    return 'Network error. Please check your internet connection and try again.';
  }
  if (message.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (message.includes('email not confirmed')) {
    return 'Your email is not verified yet. Please check your inbox and click the confirmation link.';
  }
  if (message.includes('user already registered') || message.includes('already been registered')) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (message.includes('password should be at least')) {
    return 'Password is too short. Please choose a stronger password.';
  }
  if (message.includes('same password') || message.includes('different from the old password')) {
    return 'Your new password must be different from your old password.';
  }
  if (message.includes('rate limit') || message.includes('too many requests') || status === 429) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (message.includes('invalid email') || message.includes('unable to validate email')) {
    return 'Please enter a valid email address.';
  }
  if (message.includes('signup') && message.includes('disabled')) {
    return 'New sign-ups are currently disabled.';
  }
  if (message.includes('auth session missing') || message.includes('session expired') || message.includes('jwt expired')) {
    return 'Your reset link has expired. Please request a new one.';
  }
  return error.message || 'Something went wrong. Please try again.';
}
