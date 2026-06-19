import api from "./axios";
import { getLocalInvoices, addLocalInvoice, updateLocalInvoice, deleteLocalInvoice } from "../utils/localDb";

export const getInvoices = async (params) => {
  try {
    return await api.get("/invoices", { params });
  } catch {
    const local = getLocalInvoices();
    return { data: { data: local, pagination: { page: 1, limit: local.length, total: local.length, totalPages: 1 } } };
  }
};

export const getInvoiceById = async (id) => {
  try {
    return await api.get(`/invoices/${id}`);
  } catch {
    const local = getLocalInvoices().find((inv) => inv.id === id);
    return { data: local || null };
  }
};

export const generateInvoice = async (data) => {
  try {
    return await api.post("/invoices", data);
  } catch {
    const local = addLocalInvoice(data);
    return { data: { message: "Invoice generated locally", invoice: local }, __local: true };
  }
};

export const updateInvoice = async (id, data) => {
  try {
    return await api.put(`/invoices/${id}`, data);
  } catch {
    const local = updateLocalInvoice(id, data);
    return { data: { message: "Invoice updated locally", invoice: local }, __local: true };
  }
};

export const deleteInvoice = async (id) => {
  try {
    return await api.delete(`/invoices/${id}`);
  } catch {
    deleteLocalInvoice(id);
    return { data: { message: "Invoice deleted locally" }, __local: true };
  }
};

export const markInvoicePaid = async (id) => {
  try {
    return await api.post(`/invoices/${id}/mark-paid`);
  } catch {
    const local = updateLocalInvoice(id, { status: "paid", paidAt: new Date().toISOString() });
    return { data: { message: "Invoice marked paid locally", invoice: local }, __local: true };
  }
};
