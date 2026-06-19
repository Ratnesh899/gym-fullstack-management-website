import api from "./axios";

export const login = (data) => api.post("/auth/login", data);
export const register = (data) => api.post("/auth/register", data);
export const getMe = () => api.get("/auth/me");
export const logout = (data) => api.post("/auth/logout", data || {});
export const refreshToken = (data) => api.post("/auth/refresh", data);
export const forgotPassword = (data) => api.post("/auth/forgot-password", data);
export const resetPassword = (data) => api.post("/auth/reset-password", data);
export const verifyEmail = (data) => api.post("/auth/verify-email", data);
export const updateProfile = (data) => api.put("/auth/profile", data);
