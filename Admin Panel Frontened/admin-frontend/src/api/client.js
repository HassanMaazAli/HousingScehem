const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/admin';
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;

export async function adminFetch(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': ADMIN_KEY,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}