const BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Cannot reach the server. Make sure the backend is running (npm run dev in the backend folder) and try again.',
      0
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // empty or non-JSON response
  }

  if (!res.ok) {
    throw new ApiError(data?.message || 'Something went wrong. Please try again.', res.status);
  }
  return data;
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const api = {
  // Auth
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  forgotPassword: (payload) => request('/auth/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: payload }),
  
  getMyListings: () => request('/properties/my-listings'),
  getInquiries: () => request('/properties/inquiries'),
  updatePropertyStatus: (id, status) =>
    request(`/properties/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteProperty: (id) => request(`/properties/${id}`, { method: 'DELETE' }),
  getProfile: () => request('/user/profile'),
  updateProfile: (payload) => request('/user/profile', { method: 'PATCH', body: payload }),
  // User & Legacy Plots
  getProfile: () => request('/user/profile'),
  getPlots: () => request('/user/plots'),

  // Property Marketplace
  getPropertyFeed: (params) => request(`/properties/feed${buildQuery(params)}`),
  searchProperties: (params) => request(`/properties/search${buildQuery(params)}`),
  getSavedProperties: () => request('/properties/saved'),
  getPropertyById: (id) => request(`/properties/${id}`),
  createProperty: (payload) => request('/properties', { method: 'POST', body: payload }),
  toggleFavoriteProperty: (id) => request(`/properties/${id}/favorite`, { method: 'POST' }),
  inquireProperty: (id, payload) =>
    request(`/properties/${id}/inquire`, { method: 'POST', body: payload }),
  uploadPropertyImages: async (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));

    const res = await fetch(`${BASE}/api/properties/upload-images`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new ApiError(data?.message || 'Image upload failed.', res.status);
    }
    return data;
  },
};