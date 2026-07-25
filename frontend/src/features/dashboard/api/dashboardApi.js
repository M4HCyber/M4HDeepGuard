import { api } from "../../../services/apiClient";

export const dashboardApi = {
  getStats: () => api.get("/analysis/dashboard-stats").then((r) => r.data),
};
