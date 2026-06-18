const db = require("../db");
const { trainersTable } = require("../models/trainer.model");
const { classesTable } = require("../models/class.model");
const { eq, or, ilike, sql } = require("drizzle-orm");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, isValidEmail, parsePagination, sanitizeBody } = require("../utils/validation");

exports.getAllTrainers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const { limit, offset } = parsePagination(req.query);

  let whereClause;
  if (search) {
    const pattern = `%${search.trim()}%`;
    whereClause = or(
      ilike(trainersTable.firstName, pattern),
      ilike(trainersTable.lastName, pattern),
      ilike(trainersTable.email, pattern)
    );
  }

  const [trainers, countResult] = await Promise.all([
    db
      .select()
      .from(trainersTable)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(trainersTable.firstName),
    db
      .select({ count: sql`count(*)` })
      .from(trainersTable)
      .where(whereClause),
  ]);

  const total = Number(countResult[0].count);
  return res.json({ data: trainers, pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.getTrainerById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid trainer ID format" });
  }

  const [trainer] = await db
    .select()
    .from(trainersTable)
    .where(eq(trainersTable.id, req.params.id));

  if (!trainer) {
    return res.status(404).json({ error: "Trainer not found" });
  }

  return res.json(trainer);
});

exports.getTrainerClasses = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "trainerId must be a valid UUID" });
  }

  const classes = await db
    .select()
    .from(classesTable)
    .where(eq(classesTable.trainerId, req.params.id))
    .orderBy(classesTable.schedule);

  return res.json({ data: classes });
});

exports.createTrainer = asyncHandler(async (req, res) => {
  requireFields(req.body, ["firstName", "lastName", "email"]);

  const sanitized = sanitizeBody(req.body, ["firstName", "lastName", "email", "phone", "specialization"]);
  const { firstName, lastName, email, phone, specialization } = sanitized;
  const { salary } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const numericSalary = salary !== undefined ? Number(salary) : undefined;

  const [newTrainer] = await db
    .insert(trainersTable)
    .values({ firstName, lastName, email, phone, specialization, salary: numericSalary })
    .returning();

  return res.status(201).json({ message: "Trainer created successfully", trainer: newTrainer });
});

exports.updateTrainer = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid trainer ID format" });
  }

  const sanitized = sanitizeBody(req.body, ["firstName", "lastName", "email", "phone", "specialization"]);
  const updateData = {};

  for (const key of ["firstName", "lastName", "phone", "specialization"]) {
    if (sanitized[key] !== undefined) updateData[key] = sanitized[key];
  }
  if (sanitized.email !== undefined) {
    if (!isValidEmail(sanitized.email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }
    updateData.email = sanitized.email;
  }
  if (req.body.salary !== undefined) updateData.salary = Number(req.body.salary);

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: "No valid fields provided for update" });
  }

  const [updatedTrainer] = await db
    .update(trainersTable)
    .set(updateData)
    .where(eq(trainersTable.id, req.params.id))
    .returning();

  if (!updatedTrainer) {
    return res.status(404).json({ error: "Trainer not found" });
  }

  return res.json({ message: "Trainer updated successfully", trainer: updatedTrainer });
});

exports.deleteTrainer = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid trainer ID format" });
  }

  const [deletedTrainer] = await db
    .delete(trainersTable)
    .where(eq(trainersTable.id, req.params.id))
    .returning();

  if (!deletedTrainer) {
    return res.status(404).json({ error: "Trainer not found" });
  }

  return res.json({ message: "Trainer deleted successfully", trainer: deletedTrainer });
});
