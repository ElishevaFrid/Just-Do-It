import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5154/api",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const activeWorkspaceId = localStorage.getItem("activeWorkspaceId");
    if (activeWorkspaceId) {
      config.headers["X-Active-Workspace-Id"] = activeWorkspaceId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
