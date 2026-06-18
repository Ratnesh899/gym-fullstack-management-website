const db = require("../db");
const { classesTable } = require("../models/class.model");
const { trainersTable } = require("../models/trainer.model");
const { eq, sql } = require("drizzle-orm");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeBody, requireExists } = require("../utils/validation");

exports.getAllClasses = asyncHandler(async (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  const { trainerId } = req.query;

  let whereClause;
  if (trainerId) {
    if (!isValidUUID(trainerId)) {
      return res.status(400).json({ error: "trainerId must be a valid UUID" });
    }
    whereClause = eq(classesTable.trainerId, trainerId);
  }

  const [classes, countResult] = await Promise.all([
    db
      .select()
      .from(classesTable)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(classesTable.schedule),
    db
      .select({ count: sql`count(*)` })
      .from(classesTable)
      .where(whereClause),
  ]);

  const total = Number(countResult[0].count);
  return res.json({ data: classes, pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.getClassById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid class ID format" });
  }

  const [classData] = await db
    .select()
    .from(classesTable)
    .where(eq(classesTable.id, req.params.id));

  if (!classData) {
    return res.status(404).json({ error: "Class not found" });
  }

  return res.json(classData);
});

exports.createClass = asyncHandler(async (req, res) => {
  requireFields(req.body, ["name", "trainerId", "schedule", "durationMinutes"]);

  const sanitized = sanitizeBody(req.body, ["name", "description"]);
  const { name, description } = sanitized;
  const { trainerId, schedule, durationMinutes, capacity } = req.body;

  if (!isValidUUID(trainerId)) {
    return res.status(400).json({ error: "trainerId must be a valid UUID" });
  }

  await requireExists(db, trainersTable, trainerId, "Trainer");

  const scheduleDate = new Date(schedule);
  if (isNaN(scheduleDate.getTime())) {
    return res.status(400).json({ error: "schedule must be a valid date" });
  }

  const numDuration = Number(durationMinutes);
  if (isNaN(numDuration) || numDuration <= 0) {
    return res.status(400).json({ error: "durationMinutes must be a positive number" });
  }

  const [newClass] = await db
    .insert(classesTable)
    .values({
      name,
      description,
      trainerId,
      schedule: scheduleDate,
      durationMinutes: numDuration,
      capacity: capacity !== undefined ? Number(capacity) : 20,
    })
    .returning();

  return res.status(201).json({ message: "Class created successfully", class: newClass });
});

exports.updateClass = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid class ID format" });
  }

  const sanitized = sanitizeBody(req.body, ["name", "description"]);
  const updateData = {};

  if (sanitized.name !== undefined) updateData.name = sanitized.name;
  if (sanitized.description !== undefined) updateData.description = sanitized.description;

  if (req.body.trainerId !== undefined) {
    if (!isValidUUID(req.body.trainerId)) {
      return res.status(400).json({ error: "trainerId must be a valid UUID" });
    }
    await requireExists(db, trainersTable, req.body.trainerId, "Trainer");
    updateData.trainerId = req.body.trainerId;
  }

  if (req.body.schedule !== undefined) {
    const scheduleDate = new Date(req.body.schedule);
    if (isNaN(scheduleDate.getTime())) {
      return res.status(400).json({ error: "schedule must be a valid date" });
    }
    updateData.schedule = scheduleDate;
  }

  if (req.body.durationMinutes !== undefined) {
    const num = Number(req.body.durationMinutes);
    if (isNaN(num) || num <= 0) {
      return res.status(400).json({ error: "durationMinutes must be a positive number" });
    }
    updateData.durationMinutes = num;
  }

  if (req.body.capacity !== undefined) updateData.capacity = Number(req.body.capacity);

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: "No valid fields provided for update" });
  }

  const [updatedClass] = await db
    .update(classesTable)
    .set(updateData)
    .where(eq(classesTable.id, req.params.id))
    .returning();

  if (!updatedClass) {
    return res.status(404).json({ error: "Class not found" });
  }

  return res.json({ message: "Class updated successfully", class: updatedClass });
});

exports.deleteClass = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid class ID format" });
  }

  const [deletedClass] = await db
    .delete(classesTable)
    .where(eq(classesTable.id, req.params.id))
    .returning();

  if (!deletedClass) {
    return res.status(404).json({ error: "Class not found" });
  }

  return res.json({ message: "Class deleted successfully", class: deletedClass });
});
