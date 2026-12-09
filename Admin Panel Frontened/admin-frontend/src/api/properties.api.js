import { adminFetch } from './client';

export const propertiesApi = {
  // GET /api/admin/properties?page=1&perPage=10&search=&purpose=&status=
  getAll: ({ page = 1, perPage = 10, search = '', purpose = '', status = '' } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      perPage: String(perPage),
      search,
      purpose,
      status,
    });
    return adminFetch(`/properties?${params.toString()}`);
  },

  // DELETE /api/admin/properties/:id
  remove: (propertyId) =>
    adminFetch(`/properties/${propertyId}`, {
      method: 'DELETE',
    }),
};