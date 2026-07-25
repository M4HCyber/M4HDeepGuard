import { api } from "../../../services/apiClient";

export const historyApi = {
  list: (params) => api.get("/history", { params }).then((r) => r.data),
  remove: (jobId) => api.delete(`/history/${jobId}`).then((r) => r.data),
  exportCsvUrl: "/api/v1/history/export/csv",
};
