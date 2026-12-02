const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const passwordRules = [
  { id: 'len', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { id: 'number', label: 'One number (0-9)', test: (p) => /\d/.test(p) },
  { id: 'special', label: 'One special character (!@#$%...)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function validateName(value) {
  const v = value.trim();
  if (!v) return 'Full name is required.';
  if (v.length < 3) return 'Full name must be at least 3 characters.';
  if (v.length > 80) return 'Full name is too long.';
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(v)) return 'Name can only contain letters, spaces, dots, hyphens and apostrophes.';
  return '';
}

export function validateEmail(value) {
  const v = value.trim();
  if (!v) return 'Email is required.';
  if (!EMAIL_RE.test(v)) return 'Please enter a valid email address.';
  return '';
}

export function validateLoginPassword(value) {
  if (!value) return 'Password is required.';
  return '';
}

export function validateNewPassword(value) {
  if (!value) return 'Password is required.';
  const failed = passwordRules.filter((r) => !r.test(value));
  if (failed.length) return 'Password does not meet all the requirements below.';
  return '';
}

export function validateConfirm(password, confirm) {
  if (!confirm) return 'Please confirm your password.';
  if (password !== confirm) return 'Passwords do not match.';
  return '';
}
