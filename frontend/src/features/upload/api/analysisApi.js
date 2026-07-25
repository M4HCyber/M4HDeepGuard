import { api } from "../../../services/apiClient";

export const analysisApi = {
  upload: (file, onProgress) => {
    const formData = new FormData();
    formData.append("file", file);
    return api
      .post("/analysis/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) {
            onProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        },
      })
      .then((r) => r.data);
  },
  getJob: (jobId) => api.get(`/analysis/jobs/${jobId}`).then((r) => r.data.job),
  togglePin: (jobId) => api.post(`/analysis/jobs/${jobId}/pin`).then((r) => r.data.job),
  toggleFavorite: (jobId) => api.post(`/analysis/jobs/${jobId}/favorite`).then((r) => r.data.job),
  generatePdf: (jobId) =>
    api.post(`/reports/${jobId}/pdf`, null, { responseType: "blob" }).then((r) => r.data),
};
