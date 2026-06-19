const PAYMENTS_KEY = "gym_payments";
const INVOICES_KEY = "gym_invoices";

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function write(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch { /* quota exceeded or unavailable */ }
}

export function getLocalPayments() {
  return read(PAYMENTS_KEY);
}

export function addLocalPayment(payment) {
  const list = getLocalPayments();
  const entry = {
    id: crypto.randomUUID?.() || `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    ...payment,
    paymentDate: payment.paymentDate || new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  write(PAYMENTS_KEY, list);
  return entry;
}

export function updateLocalPayment(id, updates) {
  const list = getLocalPayments();
  const idx = list.findIndex((p) => p.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    write(PAYMENTS_KEY, list);
    return list[idx];
  }
  return null;
}

export function deleteLocalPayment(id) {
  const list = getLocalPayments().filter((p) => p.id !== id);
  write(PAYMENTS_KEY, list);
}

export function getLocalInvoices() {
  return read(INVOICES_KEY);
}

export function addLocalInvoice(invoice) {
  const list = getLocalInvoices();
  const num = `INV-LOCAL-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const entry = {
    id: crypto.randomUUID?.() || `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    invoiceNumber: num,
    ...invoice,
    status: invoice.status || "unpaid",
    invoiceDate: invoice.invoiceDate || new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  write(INVOICES_KEY, list);
  return entry;
}

export function updateLocalInvoice(id, updates) {
  const list = getLocalInvoices();
  const idx = list.findIndex((inv) => inv.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    write(INVOICES_KEY, list);
    return list[idx];
  }
  return null;
}

export function deleteLocalInvoice(id) {
  const list = getLocalInvoices().filter((inv) => inv.id !== id);
  write(INVOICES_KEY, list);
}

export function getLocalBillingOverview() {
  const payments = getLocalPayments();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

  let totalRevenue = 0;
  let monthlyRevenue = 0;
  let todayCollection = 0;
  let pendingCount = 0;
  let failedCount = 0;
  let refundedAmount = 0;

  for (const p of payments) {
    const amt = Number(p.amount) || 0;
    if (p.paymentStatus === "paid") {
      totalRevenue += amt;
      if (p.paymentDate >= startOfMonth) monthlyRevenue += amt;
      if (p.paymentDate >= startOfDay) todayCollection += amt;
    } else if (p.paymentStatus === "pending") {
      pendingCount++;
    } else if (p.paymentStatus === "failed") {
      failedCount++;
    } else if (p.paymentStatus === "refunded") {
      refundedAmount += amt;
    }
  }

  return {
    totalRevenue,
    monthlyRevenue,
    todayCollection,
    pendingCount,
    failedCount,
    refundedAmount,
    overdueCount: 0,
  };
}
