import api from "./axios";
import { getLocalPayments, getLocalInvoices, getLocalBillingOverview } from "../utils/localDb";

export const getBillingOverview = async (params) => {
  try {
    return await api.get("/billing/overview", { params });
  } catch {
    return { data: getLocalBillingOverview() };
  }
};

export const getRevenueByPlan = async (params) => {
  try {
    return await api.get("/billing/revenue-by-plan", { params });
  } catch {
    return { data: [] };
  }
};

export const getRevenueByMethod = async (params) => {
  try {
    return await api.get("/billing/revenue-by-method", { params });
  } catch {
    return { data: [] };
  }
};

export const getRecentTransactions = async (params) => {
  try {
    return await api.get("/billing/transactions", { params });
  } catch {
    const local = getLocalPayments().slice(0, 5);
    return { data: { data: local } };
  }
};

export const getDuePayments = async (params) => {
  try {
    return await api.get("/billing/due", { params });
  } catch {
    const local = getLocalPayments().filter((p) => p.paymentStatus === "pending").slice(0, 5);
    return { data: { data: local } };
  }
};

export const getOverdueInvoices = async (params) => {
  try {
    return await api.get("/billing/overdue", { params });
  } catch {
    const local = getLocalInvoices().filter((inv) => inv.status === "overdue");
    return { data: { data: local } };
  }
};
