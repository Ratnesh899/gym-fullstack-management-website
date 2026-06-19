import api from "./axios";

export const getCompetitors = (params) => api.get("/market/gyms", { params });

export const getCompetitorById = (id) => api.get(`/market/gyms/${id}`);

export const createCompetitor = (data) => api.post("/market/gyms", data);

export const updateCompetitor = (id, data) => api.put(`/market/gyms/${id}`, data);

export const deleteCompetitor = (id) => api.delete(`/market/gyms/${id}`);

export const searchPlaces = (data) => api.post("/market/search-places", data);

export const analyzePricing = (data) => api.post("/market/analyze-pricing", data);

export const getMarketSummary = (params) => api.get("/market/summary", { params });
