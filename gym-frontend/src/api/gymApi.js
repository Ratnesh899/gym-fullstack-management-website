import api from "./axios";

export const getGyms = (params) => api.get("/gyms", { params });
export const getGym = (id) => api.get(`/gyms/${id}`);
export const createGym = (data) => api.post("/gyms", data);
export const updateGym = (id, data) => api.put(`/gyms/${id}`, data);
export const deleteGym = (id) => api.delete(`/gyms/${id}`);
