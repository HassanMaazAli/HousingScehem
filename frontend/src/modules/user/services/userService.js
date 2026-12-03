import { api } from '../../../lib/api';

export const userService = {
  async getProfile() {
    const response = await api.getProfile();
    return response.profile;
  },
};