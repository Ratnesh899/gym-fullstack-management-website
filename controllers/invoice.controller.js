const { eq, or, ilike, sql, desc, and } = require("drizzle-orm");
const db = require("../db");
const { invoicesTable } = require("../models/invoice.model");
const { membersTable } = require("../models/member.model");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeString } = require("../utils/validation");

async function generateInvoiceNumber() {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const prefix = `INV-${y}${m}${d}-`;

  const [last] = await db
    .select({ num: sql`COALESCE(MAX(CAST(SPLIT_PART(invoice_number, '-', 4) AS INTEGER)), 0)` })
    .from(invoicesTable)
    .where(ilike(invoicesTable.invoiceNumber, `${prefix}%`));

  const seq = Number(last.num) + 1;
  return `${prefix}${String(seq).padStart(4, "0")}`;
}

exports.getAllInvoices = asyncHandler(async (req, res) => {
  const { search, status, memberId } = req.query;
  const { limit, offset } = parsePagination(req.query);

  const conditions = [];

  if (search) {
    const pattern = `%${search.trim()}%`;
    conditions.push(
      or(
        ilike(invoicesTable.invoiceNumber, pattern),
        ilike(invoicesTable.status, pattern),
      )
    );
  }

  if (status) {
    conditions.push(eq(invoicesTable.status, status));
  }

  if (memberId) {
    if (!isValidUUID(memberId)) {
      return res.status(400).json({ error: "Invalid member ID format" });
    }
    conditions.push(eq(invoicesTable.memberId, memberId));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [invoices, countResult] = await Promise.all([
    db
      .select()
      .from(invoicesTable)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(desc(invoicesTable.invoiceDate)),
    db
      .select({ count: sql`count(*)` })
      .from(invoicesTable)
      .where(whereClause),
  ]);

  const total = Number(countResult[0].count);
  return res.json({
    data: invoices,
    pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

exports.getInvoiceById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid invoice ID format" });
  }

  const [invoice] = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.id, req.params.id));

  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  return res.json(invoice);
});

exports.createInvoice = asyncHandler(async (req, res) => {
  requireFields(req.body, ["memberId", "amount"]);

  const { memberId, amount, tax, discount, dueDate, notes } = req.body;

  if (!isValidUUID(memberId)) {
    return res.status(400).json({ error: "Invalid member ID format" });
  }

  const [member] = await db.select().from(membersTable).where(eq(membersTable.id, memberId)).limit(1);
  if (!member) {
    return res.status(404).json({ error: "Member not found" });
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ error: "Amount must be a positive number" });
  }

  const parsedTax = parseFloat(tax) || 0;
  const parsedDiscount = parseFloat(discount) || 0;
  const totalAmount = parsedAmount + parsedTax - parsedDiscount;

  if (totalAmount <= 0) {
    return res.status(400).json({ error: "Total amount must be positive after tax and discount" });
  }

  const invoiceNumber = await generateInvoiceNumber();

  const data = {
    invoiceNumber,
    memberId,
    amount: parsedAmount.toString(),
    tax: parsedTax.toString(),
    discount: parsedDiscount.toString(),
    totalAmount: totalAmount.toString(),
    status: "unpaid",
    notes: sanitizeString(notes),
  };

  if (dueDate) {
    data.dueDate = new Date(dueDate);
  }

  const [newInvoice] = await db
    .insert(invoicesTable)
    .values(data)
    .returning();

  return res.status(201).json({ message: "Invoice generated successfully", invoice: newInvoice });
});

exports.updateInvoice = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid invoice ID format" });
  }

  const allowedFields = ["amount", "tax", "discount", "status", "dueDate", "notes"];
  const updateData = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === "notes") {
        updateData[field] = sanitizeString(req.body[field]);
      } else if (field === "dueDate") {
        updateData[field] = new Date(req.body[field]);
      } else {
        updateData[field] = req.body[field];
      }
    }
  }

  if (req.body.amount !== undefined) {
    const parsed = parseFloat(req.body.amount);
    if (isNaN(parsed) || parsed <= 0) {
      return res.status(400).json({ error: "Amount must be a positive number" });
    }
    updateData.amount = parsed.toString();
  }

  if (req.body.tax !== undefined || req.body.discount !== undefined || req.body.amount !== undefined) {
    const [current] = await db
      .select()
      .from(invoicesTable)
      .where(eq(invoicesTable.id, req.params.id));

    if (current) {
      const amt = parseFloat(updateData.amount ?? current.amount);
      const tx = parseFloat(updateData.tax ?? current.tax);
      const disc = parseFloat(updateData.discount ?? current.discount);
      updateData.totalAmount = (amt + tx - disc).toString();
    }
  }

  if (updateData.status && !["paid", "unpaid", "overdue", "cancelled"].includes(updateData.status)) {
    return res.status(400).json({ error: "Invalid invoice status" });
  }

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: "No valid fields provided for update" });
  }

  updateData.updatedAt = new Date();

  const [updatedInvoice] = await db
    .update(invoicesTable)
    .set(updateData)
    .where(eq(invoicesTable.id, req.params.id))
    .returning();

  if (!updatedInvoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  return res.json({ message: "Invoice updated successfully", invoice: updatedInvoice });
});

exports.deleteInvoice = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid invoice ID format" });
  }

  const [deletedInvoice] = await db
    .delete(invoicesTable)
    .where(eq(invoicesTable.id, req.params.id))
    .returning();

  if (!deletedInvoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  return res.json({ message: "Invoice deleted successfully" });
});

exports.markInvoicePaid = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid invoice ID format" });
  }

  const [invoice] = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.id, req.params.id));

  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  if (invoice.status === "paid") {
    return res.status(400).json({ error: "Invoice is already marked as paid" });
  }

  const [updatedInvoice] = await db
    .update(invoicesTable)
    .set({
      status: "paid",
      paidAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(invoicesTable.id, req.params.id))
    .returning();

  return res.json({ message: "Invoice marked as paid", invoice: updatedInvoice });
});

exports.generateInvoiceNumber = generateInvoiceNumber;
