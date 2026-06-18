const db = require("../db");
const { membershipPlansTable } = require("../models/membershipPlan.model");
const { eq, ilike, sql } = require("drizzle-orm");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeBody } = require("../utils/validation");

exports.getAllPlans = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const { limit, offset } = parsePagination(req.query);

  let whereClause;
  if (search) {
    whereClause = ilike(membershipPlansTable.name, `%${search.trim()}%`);
  }

  const [plans, countResult] = await Promise.all([
    db
      .select()
      .from(membershipPlansTable)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(membershipPlansTable.name),
    db
      .select({ count: sql`count(*)` })
      .from(membershipPlansTable)
      .where(whereClause),
  ]);

  const total = Number(countResult[0].count);
  return res.json({ data: plans, pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.getPlanById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid plan ID format" });
  }

  const [plan] = await db
    .select()
    .from(membershipPlansTable)
    .where(eq(membershipPlansTable.id, req.params.id));

  if (!plan) {
    return res.status(404).json({ error: "Plan not found" });
  }

  return res.json(plan);
});

exports.createPlan = asyncHandler(async (req, res) => {
  requireFields(req.body, ["name", "durationDays", "price"]);

  const sanitized = sanitizeBody(req.body, ["name", "description"]);
  const { name, description } = sanitized;
  const numericDuration = Number(req.body.durationDays);
  const numericPrice = Number(req.body.price);

  if (isNaN(numericDuration) || numericDuration <= 0) {
    return res.status(400).json({ error: "durationDays must be a positive number" });
  }

  if (isNaN(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ error: "price must be a positive number" });
  }

  const [newPlan] = await db
    .insert(membershipPlansTable)
    .values({ name, durationDays: numericDuration, price: numericPrice, description })
    .returning();

  return res.status(201).json({ message: "Plan created successfully", plan: newPlan });
});

exports.updatePlan = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid plan ID format" });
  }

  const sanitized = sanitizeBody(req.body, ["name", "description"]);
  const updateData = {};

  if (sanitized.name !== undefined) updateData.name = sanitized.name;
  if (sanitized.description !== undefined) updateData.description = sanitized.description;

  if (req.body.durationDays !== undefined) {
    const num = Number(req.body.durationDays);
    if (isNaN(num) || num <= 0) {
      return res.status(400).json({ error: "durationDays must be a positive number" });
    }
    updateData.durationDays = num;
  }

  if (req.body.price !== undefined) {
    const num = Number(req.body.price);
    if (isNaN(num) || num <= 0) {
      return res.status(400).json({ error: "price must be a positive number" });
    }
    updateData.price = num;
  }

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: "No valid fields provided for update" });
  }

  const [updatedPlan] = await db
    .update(membershipPlansTable)
    .set(updateData)
    .where(eq(membershipPlansTable.id, req.params.id))
    .returning();

  if (!updatedPlan) {
    return res.status(404).json({ error: "Plan not found" });
  }

  return res.json({ message: "Plan updated successfully", plan: updatedPlan });
});

exports.deletePlan = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid plan ID format" });
  }

  const [deletedPlan] = await db
    .delete(membershipPlansTable)
    .where(eq(membershipPlansTable.id, req.params.id))
    .returning();

  if (!deletedPlan) {
    return res.status(404).json({ error: "Plan not found" });
  }

  return res.json({ message: "Plan deleted successfully", plan: deletedPlan });
});
