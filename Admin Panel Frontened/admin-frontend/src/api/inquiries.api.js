import { adminFetch } from './client';

export const inquiriesApi = {
  // GET /api/admin/inquiries?page=1&perPage=10&search=&status=
  getAll: ({ page = 1, perPage = 10, search = '', status = '' } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      perPage: String(perPage),
      search,
      status,
    });
    return adminFetch(`/inquiries?${params.toString()}`);
  },

  // PATCH /api/admin/inquiries/:id/status
  updateStatus: (inquiryId, status) =>
    adminFetch(`/inquiries/${inquiryId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // DELETE /api/admin/inquiries/:id
  remove: (inquiryId) =>
    adminFetch(`/inquiries/${inquiryId}`, {
      method: 'DELETE',
    }),
};