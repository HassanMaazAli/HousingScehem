const BASE = import.meta.env.VITE_API_URL || '';

const responseCache = new Map();
const CACHE_TTL_MS = 45 * 1000; // 45 seconds

export function clearApiCache() {
  responseCache.clear();
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, useCache = true } = {}) {
  const isGet = method === 'GET';
  const cacheKey = `${method}:${path}`;

  if (isGet && useCache && responseCache.has(cacheKey)) {
    const cached = responseCache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const isFormData = body instanceof FormData;
  let res;

  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      credentials: 'include',
      headers: !isFormData && body ? { 'Content-Type': 'application/json' } : undefined,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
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

  if (isGet) {
    responseCache.set(cacheKey, { data, timestamp: Date.now() });
  } else {
    // Clear cached lists whenever data is created, updated, favorited, or deleted
    clearApiCache();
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
  logout: () => {
    clearApiCache();
    return request('/auth/logout', { method: 'POST' });
  },
  me: () => request('/auth/me'),
  forgotPassword: (payload) => request('/auth/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: payload }),

  // User Profile & Legacy Plots
  getProfile: () => request('/user/profile'),
  updateProfile: (payload) => request('/user/profile', { method: 'PATCH', body: payload }),
  getPlots: () => request('/user/plots'),

  // Seller / Landlord Listings & Inquiries
  getMyListings: () => request('/properties/my-listings'),
  getInquiries: () => request('/properties/inquiries'),
  updatePropertyStatus: (id, status) =>
    request(`/properties/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteProperty: (id) => request(`/properties/${id}`, { method: 'DELETE' }),

  // Property Marketplace
  getPropertyFeed: (params) => request(`/properties/feed${buildQuery(params)}`),
  searchProperties: (params) => request(`/properties/search${buildQuery(params)}`),
  getSavedProperties: () => request('/properties/saved'),
  getPropertyById: (id) => request(`/properties/${id}`),
  createProperty: (payload) => request('/properties', { method: 'POST', body: payload }),
  toggleFavorite: (id) => request(`/properties/${id}/favorite`, { method: 'POST' }),
  toggleFavoriteProperty: (id) => request(`/properties/${id}/favorite`, { method: 'POST' }),
  inquireProperty: (id, payload) =>
    request(`/properties/${id}/inquire`, { method: 'POST', body: payload }),

  // Supports both FormData and FileList / File[]
  uploadPropertyImages: (filesOrFormData) => {
    let formData;
    if (filesOrFormData instanceof FormData) {
      formData = filesOrFormData;
    } else {
      formData = new FormData();
      Array.from(filesOrFormData || []).forEach((file) => formData.append('images', file));
    }

    return request('/properties/upload-images', {
      method: 'POST',
      body: formData,
    });
  },
};