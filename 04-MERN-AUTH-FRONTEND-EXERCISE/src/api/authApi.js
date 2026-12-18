import axiosClient from "./axiosClient";
export const registerUser = (userData) => axiosClient.post("/auth/register", userData);
export const loginUser = (credentials) => axiosClient.post("/auth/login", credentials);
export const getCurrentUser = () => axiosClient.get("/auth/me");
export const logoutUser = () => axiosClient.post("/auth/logout");
