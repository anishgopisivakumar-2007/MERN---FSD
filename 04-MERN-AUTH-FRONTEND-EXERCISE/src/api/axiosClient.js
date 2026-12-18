import axios from "axios";
const axiosClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" }
});
let onUnauthorized = null;
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    if (
      error.response?.status === 401 &&
      !["/auth/login", "/auth/register", "/auth/me", "/auth/logout"].some((path) => url.includes(path))
    ) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);
export default axiosClient;