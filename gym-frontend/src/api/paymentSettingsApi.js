import api from "./axios";

export const getPaymentSettings = (gymId) => api.get(`/payment-settings/${gymId || ""}`);
export const updatePaymentSettings = (data, gymId) => api.put(`/payment-settings/${gymId || ""}`, data);
