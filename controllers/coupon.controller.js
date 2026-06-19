const { eq, and, sql, lte, gte } = require("drizzle-orm");
const db = require("../db");
const { couponsTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeString } = require("../utils/validation");

exports.getAllCoupons = asyncHandler(async (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  const [data, [{ count }]] = await Promise.all([
    db.select().from(couponsTable).limit(limit).offset(offset).orderBy(couponsTable.createdAt),
    db.select({ count: sql`count(*)` }).from(couponsTable),
  ]);
  return res.json({ data, pagination: { page: offset / limit + 1, limit, total: Number(count), totalPages: Math.ceil(Number(count) / limit) } });
});

exports.getCouponById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid coupon ID" });
  const [c] = await db.select().from(couponsTable).where(eq(couponsTable.id, req.params.id));
  if (!c) return res.status(404).json({ error: "Coupon not found" });
  return res.json(c);
});

exports.validateCoupon = asyncHandler(async (req, res) => {
  const { code, amount } = req.body;
  if (!code) return res.status(400).json({ error: "Coupon code is required" });
  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, code.toUpperCase())).limit(1);
  if (!coupon) return res.status(404).json({ error: "Invalid coupon code" });
  if (!coupon.isActive) return res.status(400).json({ error: "Coupon is no longer active" });
  if (coupon.maxUses > 0 && coupon.currentUses >= coupon.maxUses) return res.status(400).json({ error: "Coupon usage limit reached" });
  if (coupon.validUntil && new Date(coupon.validUntil) < new Date()) return res.status(400).json({ error: "Coupon has expired" });
  if (coupon.minAmount && amount && parseFloat(amount) < parseFloat(coupon.minAmount)) {
    return res.status(400).json({ error: `Minimum purchase amount is ${coupon.minAmount}` });
  }
  let discount = 0;
  if (coupon.discountType === "percentage") discount = (parseFloat(amount || 0) * parseFloat(coupon.discountValue)) / 100;
  else discount = parseFloat(coupon.discountValue);
  return res.json({ valid: true, coupon, discount });
});

exports.createCoupon = asyncHandler(async (req, res) => {
  requireFields(req.body, ["code", "discountType", "discountValue"]);
  const { code, discountType, discountValue, maxUses, minAmount, validFrom, validUntil, isActive } = req.body;
  if (!["percentage", "fixed"].includes(discountType)) return res.status(400).json({ error: "discountType must be percentage or fixed" });
  const [c] = await db.insert(couponsTable).values({
    code: sanitizeString(code).toUpperCase(), discountType, discountValue: discountValue.toString(),
    maxUses: maxUses || 0, minAmount: minAmount ? minAmount.toString() : null,
    validFrom: validFrom ? new Date(validFrom) : new Date(),
    validUntil: validUntil ? new Date(validUntil) : null,
    isActive: isActive !== undefined ? isActive : true,
  }).returning();
  return res.status(201).json(c);
});

exports.updateCoupon = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid coupon ID" });
  const fields = ["discountType", "discountValue", "maxUses", "minAmount", "validFrom", "validUntil", "isActive"];
  const update = {};
  for (const f of fields) { if (req.body[f] !== undefined) update[f] = req.body[f]; }
  if (update.discountValue) update.discountValue = update.discountValue.toString();
  if (update.minAmount) update.minAmount = update.minAmount.toString();
  update.updatedAt = new Date();
  const [c] = await db.update(couponsTable).set(update).where(eq(couponsTable.id, req.params.id)).returning();
  if (!c) return res.status(404).json({ error: "Coupon not found" });
  return res.json(c);
});

exports.deleteCoupon = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid coupon ID" });
  const [c] = await db.delete(couponsTable).where(eq(couponsTable.id, req.params.id)).returning();
  if (!c) return res.status(404).json({ error: "Coupon not found" });
  return res.json({ message: "Coupon deleted" });
});
