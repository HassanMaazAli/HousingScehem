
import { api } from '../../../lib/api';

export const plotService = {
  async getPlots() {
    const response = await api.getPlots();
    return response.plots;
  },
};
