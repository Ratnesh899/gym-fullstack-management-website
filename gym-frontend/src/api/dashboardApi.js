import api from "./axios";

export const getDashboardStats = () => api.get("/dashboard/stats");

export const getDashboardCharts = () => api.get("/dashboard/charts");

export const getRecentMembers = (params) => api.get("/dashboard/recent-members", { params });

export const getExpiringMemberships = (params) =>
  api.get("/dashboard/expiring-memberships", { params });

export const getTodayClasses = (params) => api.get("/dashboard/today-classes", { params });

export const getRecentAttendance = (params) =>
  api.get("/dashboard/recent-attendance", { params });

export const getRecentPayments = (params) =>
  api.get("/dashboard/recent-payments", { params });
