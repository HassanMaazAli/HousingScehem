import { adminFetch } from './client';

export const usersApi = {
  // GET /api/admin/users?page=1&perPage=10
getAll: (page = 1, perPage = 10, search = '') =>
  adminFetch(`/users?page=${page}&perPage=${perPage}&search=${encodeURIComponent(search)}`),

  // POST /api/admin/users
  create: (payload) =>
    adminFetch('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // DELETE /api/admin/users/:id
  remove: (userId) =>
    adminFetch(`/users/${userId}`, {
      method: 'DELETE',
    }),
};