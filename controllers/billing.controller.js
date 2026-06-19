const { sql, eq, and, or, desc } = require("drizzle-orm");
const db = require("../db");
const { paymentsTable } = require("../models/payment.model");
const { invoicesTable } = require("../models/invoice.model");
const asyncHandler = require("../utils/asyncHandler");

exports.getBillingOverview = asyncHandler(async (req, res) => {
  const paidOrSuccess = or(eq(paymentsTable.paymentStatus, "paid"), eq(paymentsTable.paymentStatus, "success"));

  const [totalRevenue] = await db
    .select({ value: sql`COALESCE(SUM(CAST(amount AS DECIMAL)), 0)` })
    .from(paymentsTable)
    .where(paidOrSuccess);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [monthlyRevenue] = await db
    .select({ value: sql`COALESCE(SUM(CAST(amount AS DECIMAL)), 0)` })
    .from(paymentsTable)
    .where(
      and(
        paidOrSuccess,
        sql`${paymentsTable.paymentDate} >= ${startOfMonth.toISOString()}`
      )
    );

  const [todayCollection] = await db
    .select({ value: sql`COALESCE(SUM(CAST(amount AS DECIMAL)), 0)` })
    .from(paymentsTable)
    .where(
      and(
        paidOrSuccess,
        sql`${paymentsTable.paymentDate} >= ${startOfDay.toISOString()}`
      )
    );

  const [pendingCount] = await db
    .select({ value: sql`COUNT(*)` })
    .from(paymentsTable)
    .where(eq(paymentsTable.paymentStatus, "pending"));

  const [pendingVerificationCount] = await db
    .select({ value: sql`COUNT(*)` })
    .from(paymentsTable)
    .where(eq(paymentsTable.paymentStatus, "pending_verification"));

  const [failedCount] = await db
    .select({ value: sql`COUNT(*)` })
    .from(paymentsTable)
    .where(eq(paymentsTable.paymentStatus, "failed"));

  const [refundedAmount] = await db
    .select({ value: sql`COALESCE(SUM(CAST(amount AS DECIMAL)), 0)` })
    .from(paymentsTable)
    .where(eq(paymentsTable.paymentStatus, "refunded"));

  const [overdueCount] = await db
    .select({ value: sql`COUNT(*)` })
    .from(invoicesTable)
    .where(eq(invoicesTable.status, "overdue"));

  return res.json({
    totalRevenue: Number(totalRevenue.value),
    monthlyRevenue: Number(monthlyRevenue.value),
    todayCollection: Number(todayCollection.value),
    pendingCount: Number(pendingCount.value) + Number(pendingVerificationCount.value),
    pendingVerificationCount: Number(pendingVerificationCount.value),
    failedCount: Number(failedCount.value),
    refundedAmount: Number(refundedAmount.value),
    overdueCount: Number(overdueCount.value),
  });
});

exports.getRevenueByPlan = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const revenueConditions = [or(eq(paymentsTable.paymentStatus, "paid"), eq(paymentsTable.paymentStatus, "success"))];
  if (startDate) revenueConditions.push(sql`${paymentsTable.paymentDate} >= ${new Date(startDate).toISOString()}`);
  if (endDate) revenueConditions.push(sql`${paymentsTable.paymentDate} <= ${new Date(endDate).toISOString()}`);

  const data = await db
    .select({
      planId: paymentsTable.membershipPlanId,
      revenue: sql`COALESCE(SUM(CAST(${paymentsTable.amount} AS DECIMAL)), 0)`,
      count: sql`COUNT(*)`,
    })
    .from(paymentsTable)
    .where(and(...revenueConditions))
    .groupBy(paymentsTable.membershipPlanId);

  return res.json(data);
});

exports.getRevenueByMethod = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const methodConditions = [or(eq(paymentsTable.paymentStatus, "paid"), eq(paymentsTable.paymentStatus, "success"))];
  if (startDate) methodConditions.push(sql`${paymentsTable.paymentDate} >= ${new Date(startDate).toISOString()}`);
  if (endDate) methodConditions.push(sql`${paymentsTable.paymentDate} <= ${new Date(endDate).toISOString()}`);

  const data = await db
    .select({
      method: paymentsTable.paymentMethod,
      revenue: sql`COALESCE(SUM(CAST(${paymentsTable.amount} AS DECIMAL)), 0)`,
      count: sql`COUNT(*)`,
    })
    .from(paymentsTable)
    .where(and(...methodConditions))
    .groupBy(paymentsTable.paymentMethod);

  return res.json(data);
});

exports.getRecentTransactions = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const data = await db
    .select()
    .from(paymentsTable)
    .orderBy(desc(paymentsTable.paymentDate))
    .limit(limit);

  return res.json({ data });
});

exports.getDuePayments = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const data = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.paymentStatus, "pending"))
    .orderBy(desc(paymentsTable.paymentDate))
    .limit(limit);

  return res.json({ data });
});

exports.getOverdueInvoices = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const data = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.status, "overdue"))
    .orderBy(desc(invoicesTable.dueDate))
    .limit(limit);

  return res.json({ data });
});
