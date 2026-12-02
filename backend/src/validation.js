const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const passwordRules = [
  (p) => p.length >= 8,
  (p) => /[A-Z]/.test(p),
  (p) => /[a-z]/.test(p),
  (p) => /\d/.test(p),
  (p) => /[^A-Za-z0-9]/.test(p),
];

const str = (v) => (typeof v === 'string' ? v : '');

export function checkName(value) {
  const v = str(value).trim();
  if (!v) return 'Full name is required.';
  if (v.length < 3) return 'Full name must be at least 3 characters.';
  if (v.length > 80) return 'Full name is too long.';
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(v)) return 'Name can only contain letters, spaces, dots, hyphens and apostrophes.';
  return '';
}

export function checkEmail(value) {
  const v = str(value).trim();
  if (!v) return 'Email is required.';
  if (v.length > 254 || !EMAIL_RE.test(v)) return 'Please enter a valid email address.';
  return '';
}

export function checkNewPassword(value) {
  const v = str(value);
  if (!v) return 'Password is required.';
  if (v.length > 72) return 'Password is too long (max 72 characters).';
  if (!passwordRules.every((rule) => rule(v))) {
    return 'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number and a special character.';
  }
  return '';
}

// Returns the first error message found, or '' when everything is valid.
export function firstError(...checks) {
  return checks.find(Boolean) || '';
}
