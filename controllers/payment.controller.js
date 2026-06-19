const { eq, or, ilike, sql, desc, and } = require("drizzle-orm");
const db = require("../db");
const { paymentsTable, paymentSettingsTable, invoicesTable, memberMembershipsTable, membershipPlansTable, notificationsTable, usersTable, paymentAuditLogsTable } = require("../models");
const { membersTable } = require("../models/member.model");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeString } = require("../utils/validation");
const { generateInvoiceNumber } = require("./invoice.controller");
const { formatDateTime } = require("../utils/formatDateTime");
const { emitToUser, emitToAdmins } = require("../utils/socket");
const QRCode = require("qrcode");

const VALID_STATUSES = ["pending", "pending_verification", "success", "paid", "failed", "rejected", "refunded"];
const VALID_METHODS = ["cash", "upi", "card", "bank_transfer"];

async function createAuditLog(paymentId, action, oldStatus, newStatus, performedBy, message) {
  await db.insert(paymentAuditLogsTable).values({
    paymentId,
    action,
    oldStatus,
    newStatus,
    performedBy,
    message,
  });
}

// ── LIST ──────────────────────────────────────────────────────────

exports.getAllPayments = asyncHandler(async (req, res) => {
  const { search, paymentStatus, paymentMethod, memberId } = req.query;
  const { limit, offset } = parsePagination(req.query);

  const conditions = [];

  if (search) {
    const pattern = `%${search.trim()}%`;
    conditions.push(
      or(
        ilike(paymentsTable.transactionId, pattern),
        ilike(paymentsTable.paymentMethod, pattern),
        ilike(paymentsTable.paymentStatus, pattern),
        ilike(paymentsTable.payerName, pattern),
      )
    );
  }

  if (paymentStatus) conditions.push(eq(paymentsTable.paymentStatus, paymentStatus));
  if (paymentMethod) conditions.push(eq(paymentsTable.paymentMethod, paymentMethod));
  if (memberId) {
    if (!isValidUUID(memberId)) return res.status(400).json({ error: "Invalid member ID format" });
    conditions.push(eq(paymentsTable.memberId, memberId));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [payments, countResult] = await Promise.all([
    db.select().from(paymentsTable).where(whereClause).limit(limit).offset(offset).orderBy(desc(paymentsTable.paymentDate)),
    db.select({ count: sql`count(*)` }).from(paymentsTable).where(whereClause),
  ]);

  const total = Number(countResult[0].count);
  return res.json({
    data: payments,
    pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

// ── GET BY ID ─────────────────────────────────────────────────────

exports.getPaymentById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, req.params.id));
  if (!payment) return res.status(404).json({ error: "Payment not found" });

  return res.json(payment);
});

// ── GET STATUS (for polling) ──────────────────────────────────────

exports.getPaymentStatus = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, req.params.id));
  if (!payment) return res.status(404).json({ error: "Payment not found" });

  return res.json({
    paymentId: payment.id,
    status: payment.paymentStatus,
    payerName: payment.payerName,
    upiTransactionId: payment.upiTransactionId,
    submittedAt: payment.submittedAt,
    submittedAtFormatted: payment.submittedAt ? formatDateTime(payment.submittedAt).full : null,
    verifiedAt: payment.verifiedAt,
    verifiedAtFormatted: payment.verifiedAt ? formatDateTime(payment.verifiedAt).full : null,
    createdAtFormatted: formatDateTime(payment.createdAt).full,
  });
});

// ── CREATE (generic) ──────────────────────────────────────────────

exports.createPayment = asyncHandler(async (req, res) => {
  requireFields(req.body, ["memberId", "amount", "paymentMethod"]);

  const { memberId, amount, paymentMethod, membershipPlanId, transactionId, upiTransactionId, notes } = req.body;

  if (!isValidUUID(memberId)) return res.status(400).json({ error: "Invalid member ID format" });

  const [member] = await db.select().from(membersTable).where(eq(membersTable.id, memberId)).limit(1);
  if (!member) return res.status(404).json({ error: "Member not found" });

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) return res.status(400).json({ error: "Amount must be a positive number" });

  if (!VALID_METHODS.includes(paymentMethod)) return res.status(400).json({ error: `paymentMethod must be one of: ${VALID_METHODS.join(", ")}` });

  const paymentStatus = paymentMethod === "upi" ? "pending" : "paid";

  const data = {
    memberId,
    amount: parsedAmount.toString(),
    paymentMethod,
    paymentStatus,
    notes: sanitizeString(notes),
  };

  if (membershipPlanId && isValidUUID(membershipPlanId)) data.membershipPlanId = membershipPlanId;
  if (transactionId) data.transactionId = sanitizeString(transactionId);
  if (upiTransactionId) data.upiTransactionId = sanitizeString(upiTransactionId);
  if (paymentStatus === "paid") data.paymentDate = new Date();

  const [newPayment] = await db.insert(paymentsTable).values(data).returning();

  return res.status(201).json({ message: "Payment recorded successfully", payment: newPayment });
});

// ── UPDATE ────────────────────────────────────────────────────────

exports.updatePayment = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const allowedFields = ["amount", "paymentMethod", "paymentStatus", "transactionId", "upiTransactionId", "notes", "payerName", "payerUpiId"];
  const updateData = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = field === "notes" ? sanitizeString(req.body[field]) : req.body[field];
    }
  }

  if (req.body.amount !== undefined) {
    const parsed = parseFloat(req.body.amount);
    if (isNaN(parsed) || parsed <= 0) return res.status(400).json({ error: "Amount must be a positive number" });
    updateData.amount = parsed.toString();
  }

  if (updateData.paymentMethod && !VALID_METHODS.includes(updateData.paymentMethod)) return res.status(400).json({ error: "Invalid payment method" });
  if (updateData.paymentStatus && !VALID_STATUSES.includes(updateData.paymentStatus)) return res.status(400).json({ error: "Invalid payment status" });

  if (Object.keys(updateData).length === 0) return res.status(400).json({ error: "No valid fields provided for update" });

  updateData.updatedAt = new Date();

  const [updatedPayment] = await db.update(paymentsTable).set(updateData).where(eq(paymentsTable.id, req.params.id)).returning();
  if (!updatedPayment) return res.status(404).json({ error: "Payment not found" });

  return res.json({ message: "Payment updated successfully", payment: updatedPayment });
});

// ── DELETE ────────────────────────────────────────────────────────

exports.deletePayment = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const [deletedPayment] = await db.delete(paymentsTable).where(eq(paymentsTable.id, req.params.id)).returning();
  if (!deletedPayment) return res.status(404).json({ error: "Payment not found" });

  return res.json({ message: "Payment deleted successfully" });
});

// ── CREATE UPI PAYMENT ────────────────────────────────────────────

exports.createUpiPayment = asyncHandler(async (req, res) => {
  requireFields(req.body, ["memberId", "amount"]);

  const { memberId, amount, membershipPlanId, notes } = req.body;

  if (!isValidUUID(memberId)) return res.status(400).json({ error: "Invalid member ID format" });

  const [member] = await db.select().from(membersTable).where(eq(membersTable.id, memberId)).limit(1);
  if (!member) return res.status(404).json({ error: "Member not found" });

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) return res.status(400).json({ error: "Amount must be a positive number" });

  const transactionId = `UPI-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const data = {
    memberId,
    amount: parsedAmount.toString(),
    paymentMethod: "upi",
    paymentStatus: "pending",
    transactionId,
    notes: sanitizeString(notes),
  };

  if (membershipPlanId && isValidUUID(membershipPlanId)) data.membershipPlanId = membershipPlanId;

  const [newPayment] = await db.insert(paymentsTable).values(data).returning();

  let upiId = process.env.UPI_ID || "mishrahappy297@oksbi";
  let upiDisplayName = "Gym Management";
  try {
    const gymId = member.gymId;
    if (gymId) {
      const [settings] = await db.select().from(paymentSettingsTable).where(eq(paymentSettingsTable.gymId, gymId)).limit(1);
      if (settings?.upiId) {
        upiId = settings.upiId;
        upiDisplayName = settings.upiDisplayName || upiDisplayName;
      }
    }
  } catch { /* defaults */ }

  const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(upiDisplayName)}&am=${parsedAmount}&cu=INR&tn=Membership%20Payment%20${transactionId}`;

  let qrDataUri = null;
  try {
    qrDataUri = await QRCode.toDataURL(upiLink, { width: 300, margin: 2, color: { dark: "#000000", light: "#ffffff" } });
  } catch { /* QR failed */ }

  const created = formatDateTime(newPayment.createdAt);

  return res.status(201).json({
    message: "UPI payment created",
    payment: {
      ...newPayment,
      createdAtFormatted: created.full,
    },
    upiLink,
    upiId,
    upiDisplayName,
    qrDataUri,
    createdAtFormatted: created.full,
  });
});

// ── SUBMIT TRANSACTION ────────────────────────────────────────────

exports.submitUpiTransactionId = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, req.params.id));
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  if (payment.paymentMethod !== "upi") return res.status(400).json({ error: "Only UPI payments can submit transaction IDs" });
  if (payment.paymentStatus !== "pending") return res.status(400).json({ error: `Payment is already ${payment.paymentStatus}, only pending payments can submit` });

  const { upiTransactionId, payerName, payerUpiId } = req.body;

  if (!upiTransactionId || typeof upiTransactionId !== "string" || !upiTransactionId.trim()) {
    return res.status(400).json({ error: "upiTransactionId is required" });
  }
  if (!payerName || typeof payerName !== "string" || !payerName.trim()) {
    return res.status(400).json({ error: "payerName is required" });
  }

  const sanitizedTxn = sanitizeString(upiTransactionId.trim());
  const sanitizedName = sanitizeString(payerName.trim());

  const [existing] = await db.select().from(paymentsTable).where(eq(paymentsTable.upiTransactionId, sanitizedTxn));
  if (existing) return res.status(409).json({ error: "Duplicate transaction ID — this UPI transaction has already been submitted" });

  const now = new Date();
  const [updatedPayment] = await db.update(paymentsTable).set({
    upiTransactionId: sanitizedTxn,
    payerName: sanitizedName,
    payerUpiId: payerUpiId ? sanitizeString(payerUpiId.trim()) : null,
    paymentStatus: "pending_verification",
    submittedAt: now,
    updatedAt: now,
  }).where(eq(paymentsTable.id, req.params.id)).returning();

  await createAuditLog(payment.id, "payment_submitted", payment.paymentStatus, "pending_verification", req.user?.id, `UPI transaction submitted by ${sanitizedName}`);

  const [member] = await db.select().from(membersTable).where(eq(membersTable.id, payment.memberId)).limit(1);
  const memberName = member ? `${member.firstName} ${member.lastName}` : "A member";
  const submitted = formatDateTime(now);

  const admins = await db.select().from(usersTable).where(eq(usersTable.role, "admin"));
  for (const admin of admins) {
    const [notif] = await db.insert(notificationsTable).values({
      userId: admin.id,
      memberId: payment.memberId,
      type: "payment_submitted",
      title: "UPI Payment Pending Verification",
      message: `${sanitizedName} (${memberName}) submitted UPI transaction ${sanitizedTxn} for ₹${payment.amount} on ${submitted.full}. Please verify.`,
      relatedId: payment.id,
    }).returning();

    emitToUser(admin.id, "notification_new", notif);
  }

  emitToAdmins("payment_submitted", {
    paymentId: payment.id,
    amount: payment.amount,
    payerName: sanitizedName,
    memberName,
    submittedAt: now,
    submittedAtFormatted: submitted.full,
  });

  return res.json({
    success: true,
    message: "Payment submitted for verification",
    payment: {
      id: updatedPayment.id,
      payerName: updatedPayment.payerName,
      upiTransactionId: updatedPayment.upiTransactionId,
      status: updatedPayment.paymentStatus,
      submittedAt: updatedPayment.submittedAt,
      submittedAtFormatted: submitted.full,
    },
  });
});

// ── VERIFY / REJECT ───────────────────────────────────────────────

exports.verifyUpiPayment = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const { action } = req.body;
  if (!action || !["approve", "reject"].includes(action)) {
    return res.status(400).json({ error: "action must be 'approve' or 'reject'" });
  }

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, req.params.id));
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  if (payment.paymentMethod !== "upi") return res.status(400).json({ error: "Only UPI payments can be verified through this endpoint" });
  if (payment.paymentStatus !== "pending" && payment.paymentStatus !== "pending_verification") {
    return res.status(400).json({ error: `Payment is ${payment.paymentStatus}, only pending or pending_verification payments can be verified` });
  }

  const now = new Date();

  if (action === "reject") {
    const [updatedPayment] = await db.update(paymentsTable).set({
      paymentStatus: "rejected",
      verifiedAt: now,
      verifiedBy: req.user.id,
      updatedAt: now,
    }).where(eq(paymentsTable.id, req.params.id)).returning();

    await createAuditLog(payment.id, "payment_rejected", payment.paymentStatus, "rejected", req.user.id, `Payment rejected by admin ${req.user.firstName} ${req.user.lastName}`);

    const [member] = await db.select().from(membersTable).where(eq(membersTable.id, payment.memberId)).limit(1);
    const memberName = member ? `${member.firstName} ${member.lastName}` : "A member";

    const [notif] = await db.insert(notificationsTable).values({
      userId: req.user.id,
      memberId: payment.memberId,
      type: "payment_rejected",
      title: "Payment Rejected",
      message: `${memberName}'s payment of ₹${payment.amount} (TXN: ${payment.upiTransactionId || "—"}) has been rejected.`,
      relatedId: payment.id,
    }).returning();

    emitToUser(req.user.id, "notification_new", notif);
    emitToAdmins("payment_rejected", { paymentId: payment.id, amount: payment.amount });

    return res.json({ message: "Payment rejected", payment: updatedPayment });
  }

  // ── APPROVE ──
  const [updatedPayment] = await db.update(paymentsTable).set({
    paymentStatus: "success",
    verifiedAt: now,
    verifiedBy: req.user.id,
    paymentDate: now,
    updatedAt: now,
  }).where(eq(paymentsTable.id, req.params.id)).returning();

  await createAuditLog(payment.id, "payment_verified", payment.paymentStatus, "success", req.user.id, `Payment verified by admin ${req.user.firstName} ${req.user.lastName}`);

  // ── INVOICE ──
  const invoiceNumber = await generateInvoiceNumber();
  const [newInvoice] = await db.insert(invoicesTable).values({
    invoiceNumber,
    memberId: payment.memberId,
    amount: payment.amount,
    tax: "0",
    discount: "0",
    totalAmount: payment.amount,
    status: "paid",
    invoiceDate: now,
    paidAt: now,
    gymId: payment.gymId,
    paymentId: payment.id,
  }).returning();

  // ── MEMBERSHIP ──
  let newMembership = null;
  if (payment.membershipPlanId) {
    const [plan] = await db.select().from(membershipPlansTable).where(eq(membershipPlansTable.id, payment.membershipPlanId)).limit(1);
    if (plan) {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + plan.durationDays);

      const [existingActive] = await db.select().from(memberMembershipsTable).where(
        and(eq(memberMembershipsTable.memberId, payment.memberId), eq(memberMembershipsTable.status, "active"))
      );

      if (!existingActive) {
        [newMembership] = await db.insert(memberMembershipsTable).values({
          memberId: payment.memberId,
          planId: payment.membershipPlanId,
          endDate,
          gymId: payment.gymId,
        }).returning();

        await createAuditLog(payment.id, "membership_activated", null, "active", req.user.id, `Membership activated for plan ${plan.name}`);
      }
    }
  }

  // ── NOTIFICATIONS ──
  const [member] = await db.select().from(membersTable).where(eq(membersTable.id, payment.memberId)).limit(1);
  const memberName = member ? `${member.firstName} ${member.lastName}` : "A member";
  const verified = formatDateTime(now);

  const admins = await db.select().from(usersTable).where(eq(usersTable.role, "admin"));
  for (const admin of admins) {
    const [notif] = await db.insert(notificationsTable).values({
      userId: admin.id,
      memberId: payment.memberId,
      type: "payment_success",
      title: "Payment Successful",
      message: `${memberName}'s payment of ₹${payment.amount} has been verified on ${verified.full}. Invoice ${invoiceNumber} generated.`,
      relatedId: payment.id,
    }).returning();

    emitToUser(admin.id, "notification_new", notif);
  }

  // ── SOCKET EVENTS ──
  emitToAdmins("payment_verified", {
    paymentId: payment.id,
    amount: payment.amount,
    memberName,
    invoiceNumber,
    verifiedAt: now,
    verifiedAtFormatted: verified.full,
  });

  emitToAdmins("invoice_paid", { invoiceId: newInvoice.id, invoiceNumber, amount: payment.amount });
  if (newMembership) {
    emitToAdmins("membership_activated", { membershipId: newMembership.id, memberName });
  }

  // ── EMIT PAYMENT SUCCESS ──
  emitToUser(payment.memberId, "payment_success", {
    paymentId: payment.id,
    amount: payment.amount,
    invoiceNumber,
    verifiedAtFormatted: verified.full,
  });

  return res.json({
    message: "Payment verified successfully",
    payment: updatedPayment,
    invoice: newInvoice,
    membership: newMembership,
    verifiedAtFormatted: verified.full,
  });
});

// ── HELPERS ────────────────────────────────────────────────────────

async function handlePaymentSuccess(payment, currentStatus, userId, adminName, actionLabel, now) {
  const [updatedPayment] = await db.update(paymentsTable).set({
    paymentStatus: "success",
    verifiedAt: now,
    verifiedBy: userId,
    paymentDate: now,
    paidAt: now,
    paidBy: userId,
    updatedAt: now,
  }).where(eq(paymentsTable.id, payment.id)).returning();

  const auditAction = actionLabel || "payment_verified";
  await createAuditLog(payment.id, auditAction, currentStatus, "success", userId, `Payment ${auditAction.replace("_", " ")} by ${adminName}`);

  // ── INVOICE ──
  const invoiceNumber = await generateInvoiceNumber();
  const [newInvoice] = await db.insert(invoicesTable).values({
    invoiceNumber,
    memberId: payment.memberId,
    amount: payment.amount,
    tax: "0",
    discount: "0",
    totalAmount: payment.amount,
    status: "paid",
    invoiceDate: now,
    paidAt: now,
    gymId: payment.gymId,
    paymentId: payment.id,
  }).returning();

  // ── MEMBERSHIP ──
  let newMembership = null;
  if (payment.membershipPlanId) {
    const [plan] = await db.select().from(membershipPlansTable).where(eq(membershipPlansTable.id, payment.membershipPlanId)).limit(1);
    if (plan) {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + plan.durationDays);

      const [existingActive] = await db.select().from(memberMembershipsTable).where(
        and(eq(memberMembershipsTable.memberId, payment.memberId), eq(memberMembershipsTable.status, "active"))
      );

      if (!existingActive) {
        [newMembership] = await db.insert(memberMembershipsTable).values({
          memberId: payment.memberId,
          planId: payment.membershipPlanId,
          endDate,
          gymId: payment.gymId,
        }).returning();

        await createAuditLog(payment.id, "membership_activated", null, "active", userId, `Membership activated for plan ${plan.name}`);
      }
    }
  }

  // ── NOTIFICATIONS ──
  const [member] = await db.select().from(membersTable).where(eq(membersTable.id, payment.memberId)).limit(1);
  const memberName = member ? `${member.firstName} ${member.lastName}` : "A member";
  const payerName = payment.payerName || memberName;
  const formatted = formatDateTime(now);

  // Notify all admins
  const admins = await db.select().from(usersTable).where(eq(usersTable.role, "admin"));
  for (const admin of admins) {
    const [notif] = await db.insert(notificationsTable).values({
      userId: admin.id,
      memberId: payment.memberId,
      type: "payment_success",
      title: "Payment Successful",
      message: `Payment of ₹${payment.amount} received from ${payerName}.`,
      relatedId: payment.id,
      metadata: JSON.stringify({
        paymentId: payment.id,
        invoiceId: newInvoice.id,
        memberId: payment.memberId,
        amount: payment.amount,
        payerName,
        paymentMethod: payment.paymentMethod,
        status: "success",
        ...formatted,
      }),
    }).returning();

    emitToUser(admin.id, "notification_new", notif);
  }

  // Notify the member
  const [memberNotif] = await db.insert(notificationsTable).values({
    userId: payment.memberId,
    memberId: payment.memberId,
    type: "payment_success",
    title: "Payment Confirmed",
    message: `Your payment of ₹${payment.amount} has been marked as paid successfully.`,
    relatedId: payment.id,
    metadata: JSON.stringify({
      paymentId: payment.id,
      invoiceId: newInvoice.id,
      memberId: payment.memberId,
      amount: payment.amount,
      payerName,
      status: "success",
      ...formatted,
    }),
  }).returning();

  emitToUser(payment.memberId, "notification_new", memberNotif);

  // ── SOCKET EVENTS ──
  const eventData = {
    paymentId: payment.id,
    amount: payment.amount,
    memberName,
    payerName,
    invoiceNumber,
    invoiceId: newInvoice.id,
    paymentMethod: payment.paymentMethod,
    verifiedAt: now,
    verifiedAtFormatted: formatted.full,
    date: formatted.date,
    day: formatted.day,
    time: formatted.time,
    fullDateTime: formatted.full,
    action: auditAction,
  };

  emitToAdmins("payment_success", eventData);
  emitToAdmins("payment_updated", eventData);
  emitToAll("payment_success", eventData);
  emitToUser(payment.memberId, "payment_success", eventData);
  emitToAdmins("invoice_paid", { invoiceId: newInvoice.id, invoiceNumber, amount: payment.amount });

  if (newMembership) {
    emitToAdmins("membership_activated", { membershipId: newMembership.id, memberName });
  }

  return { payment: updatedPayment, invoice: newInvoice, membership: newMembership, formatted };
}

// ── ADMIN UPDATE ───────────────────────────────────────────────────

exports.adminUpdatePayment = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, req.params.id));
  if (!payment) return res.status(404).json({ error: "Payment not found" });

  const allowedFields = ["status", "amount", "paymentMethod", "payerName", "payerUpiId", "upiTransactionId", "paidAt", "notes"];
  const updateData = {};
  const changes = [];
  let oldStatus = payment.paymentStatus;

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      let value = req.body[field];
      const dbField = field === "status" ? "paymentStatus" : field;

      if (field === "notes") value = sanitizeString(value);
      if (field === "amount") {
        const parsed = parseFloat(value);
        if (isNaN(parsed) || parsed <= 0) return res.status(400).json({ error: "Amount must be a positive number" });
        value = parsed.toString();
      }

      updateData[dbField] = value;
      changes.push(`${field}: "${payment[dbField] || ""}" → "${value}"`);
    }
  }

  if (updateData.paymentStatus && !VALID_STATUSES.includes(updateData.paymentStatus)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` });
  }
  if (updateData.paymentMethod && !VALID_METHODS.includes(updateData.paymentMethod)) {
    return res.status(400).json({ error: `Invalid method. Must be one of: ${VALID_METHODS.join(", ")}` });
  }

  // Check duplicate transaction ID if changing
  if (updateData.upiTransactionId && updateData.upiTransactionId !== payment.upiTransactionId) {
    const [existing] = await db.select().from(paymentsTable).where(
      and(eq(paymentsTable.upiTransactionId, updateData.upiTransactionId), eq(paymentsTable.id, req.params.id))
    ).limit(1);
    if (existing) return res.status(409).json({ error: "Duplicate transaction ID" });
  }

  if (Object.keys(updateData).length === 0) return res.status(400).json({ error: "No valid fields provided" });

  updateData.updatedAt = new Date();

  // If status is being changed to success, handle full success flow
  if (updateData.paymentStatus === "success" && oldStatus !== "success") {
    const result = await handlePaymentSuccess(
      { ...payment, ...updateData },
      oldStatus,
      req.user.id,
      `${req.user.firstName} ${req.user.lastName}`,
      "payment_edited",
      new Date()
    );

    // Also update any additional fields that were requested
    if (Object.keys(updateData).length > 1) {
      await db.update(paymentsTable).set(updateData).where(eq(paymentsTable.id, req.params.id));
    }

    return res.json({
      message: "Payment updated and marked as paid successfully",
      payment: result.payment,
      invoice: result.invoice,
      membership: result.membership,
      changes,
    });
  }

  const [updatedPayment] = await db.update(paymentsTable).set(updateData).where(eq(paymentsTable.id, req.params.id)).returning();

  await createAuditLog(payment.id, "payment_edited", oldStatus, updateData.paymentStatus || oldStatus, req.user.id, `Payment edited by admin ${req.user.firstName} ${req.user.lastName}: ${changes.join(", ")}`);

  if (updateData.paymentStatus && updateData.paymentStatus !== oldStatus) {
    emitToAdmins("payment_updated", {
      paymentId: payment.id,
      oldStatus,
      newStatus: updateData.paymentStatus,
      amount: payment.amount,
      updatedBy: req.user.id,
    });
  }

  return res.json({
    message: "Payment updated successfully",
    payment: updatedPayment,
    changes,
  });
});

// ── MARK AS PAID ───────────────────────────────────────────────────

exports.markAsPaid = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid payment ID format" });

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, req.params.id));
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  if (payment.paymentStatus === "success" || payment.paymentStatus === "paid") {
    return res.status(400).json({ error: "Payment is already paid" });
  }

  const { paymentMethod, amount, payerName, transactionId, notes } = req.body;

  if (!paymentMethod) return res.status(400).json({ error: "paymentMethod is required" });
  if (!VALID_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ error: `paymentMethod must be one of: ${VALID_METHODS.join(", ")}` });
  }

  const now = new Date();

  // Prepare updated fields
  const updateFields = {
    paymentMethod,
    paymentStatus: "success",
    payerName: payerName ? sanitizeString(payerName.trim()) : payment.payerName,
    upiTransactionId: paymentMethod === "upi" && transactionId ? sanitizeString(transactionId.trim()) : payment.upiTransactionId,
    transactionId: transactionId ? sanitizeString(transactionId.trim()) : payment.transactionId,
    notes: notes ? sanitizeString(notes.trim()) : payment.notes,
    paymentDate: now,
    paidAt: now,
    paidBy: req.user.id,
    updatedAt: now,
  };

  if (amount !== undefined) {
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) return res.status(400).json({ error: "Amount must be a positive number" });
    updateFields.amount = parsed.toString();
  }

  // Check duplicate transaction ID
  if (updateFields.upiTransactionId && updateFields.upiTransactionId !== payment.upiTransactionId) {
    const [existing] = await db.select().from(paymentsTable).where(
      and(eq(paymentsTable.upiTransactionId, updateFields.upiTransactionId), eq(paymentsTable.id, req.params.id))
    ).limit(1);
    if (existing) return res.status(409).json({ error: "Duplicate transaction ID" });
  }

  const result = await handlePaymentSuccess(
    { ...payment, ...updateFields },
    payment.paymentStatus,
    req.user.id,
    `${req.user.firstName} ${req.user.lastName}`,
    "payment_marked_paid",
    now
  );

  return res.json({
    message: "Payment marked as paid successfully",
    payment: result.payment,
    invoice: result.invoice,
    membership: result.membership,
    fullDateTime: result.formatted.full,
  });
});
