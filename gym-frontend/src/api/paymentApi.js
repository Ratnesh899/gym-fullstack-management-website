import api from "./axios";

export const getPayments = async (params) => {
  try {
    return await api.get("/payments", { params });
  } catch {
    return { data: { data: [], pagination: { page: 1, limit: 0, total: 0, totalPages: 1 } } };
  }
};

export const getPaymentById = async (id) => {
  return await api.get(`/payments/${id}`);
};

export const getPaymentStatus = async (id) => {
  return await api.get(`/payments/${id}/status`);
};

export const createPayment = async (data) => {
  return await api.post("/payments", data);
};

export const updatePayment = async (id, data) => {
  return await api.put(`/payments/${id}`, data);
};

export const deletePayment = async (id) => {
  return await api.delete(`/payments/${id}`);
};

export const createUpiPayment = async (data) => {
  return await api.post("/payments/upi", data);
};

export const submitUpiTransactionId = async (id, data) => {
  return await api.post(`/payments/${id}/submit-transaction`, data);
};

export const verifyUpiPayment = async (id, data) => {
  return await api.put(`/payments/${id}/verify`, data);
};

export const adminUpdatePayment = async (id, data) => {
  return await api.put(`/payments/${id}/admin-update`, data);
};

export const markAsPaid = async (id, data) => {
  return await api.post(`/payments/${id}/mark-paid`, data);
};
