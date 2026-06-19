const { eq, or, ilike, sql, and } = require("drizzle-orm");
const db = require("../db");
const { exercisesTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeString } = require("../utils/validation");

const CATEGORIES = ["Strength", "Cardio", "Flexibility", "Mobility", "Bodyweight", "Machine", "Free Weight"];
const DIFFICULTIES = ["beginner", "intermediate", "advanced"];
const EQUIPMENT_LIST = ["None", "Barbell", "Dumbbell", "Bench", "Cable Machine", "Pull-up Bar", "Parallel Bars", "Machine", "Treadmill", "Stationary Bike", "Rowing Machine", "Jump Rope", "Kettlebell", "Resistance Band"];

exports.getCategories = (req, res) => res.json(CATEGORIES);
exports.getDifficulties = (req, res) => res.json(DIFFICULTIES);
exports.getEquipmentList = (req, res) => res.json(EQUIPMENT_LIST);

exports.getAllExercises = asyncHandler(async (req, res) => {
  const { search, muscleGroup, difficulty, equipment, category } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const conditions = [];

  if (search) {
    const p = `%${search.trim()}%`;
    conditions.push(or(
      ilike(exercisesTable.name, p),
      ilike(exercisesTable.muscleGroup, p),
      ilike(exercisesTable.category, p),
      ilike(exercisesTable.equipment, p),
    ));
  }
  if (muscleGroup) conditions.push(ilike(exercisesTable.muscleGroup, `%${muscleGroup}%`));
  if (difficulty) conditions.push(eq(exercisesTable.difficulty, difficulty));
  if (equipment) conditions.push(ilike(exercisesTable.equipment, `%${equipment}%`));
  if (category) conditions.push(eq(exercisesTable.category, category));

  const where = conditions.length ? and(...conditions) : undefined;
  const [data, countResult] = await Promise.all([
    db.select().from(exercisesTable).where(where).limit(limit).offset(offset),
    db.select({ count: sql`count(*)` }).from(exercisesTable).where(where),
  ]);
  const total = Number(countResult[0].count);
  return res.json({ data, pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.getExerciseById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid exercise ID" });
  const [ex] = await db.select().from(exercisesTable).where(eq(exercisesTable.id, req.params.id));
  if (!ex) return res.status(404).json({ error: "Exercise not found" });
  return res.json(ex);
});

exports.createExercise = asyncHandler(async (req, res) => {
  requireFields(req.body, ["name"]);
  const { name, muscleGroup, category, equipment, difficulty, instructions, commonMistakes, safetyTips, caloriesBurnedPerMinute, imageUrl, videoUrl, videoEmbedUrl, youtubeUrl } = req.body;

  if (category && !CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `Category must be one of: ${CATEGORIES.join(", ")}` });
  }
  if (difficulty && !DIFFICULTIES.includes(difficulty)) {
    return res.status(400).json({ error: `Difficulty must be one of: ${DIFFICULTIES.join(", ")}` });
  }

  const [ex] = await db.insert(exercisesTable).values({
    name: sanitizeString(name),
    muscleGroup: sanitizeString(muscleGroup),
    category,
    equipment: sanitizeString(equipment),
    difficulty,
    instructions,
    commonMistakes,
    safetyTips,
    caloriesBurnedPerMinute,
    imageUrl,
    videoUrl,
    videoEmbedUrl,
    youtubeUrl,
  }).returning();
  return res.status(201).json(ex);
});

exports.updateExercise = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid exercise ID" });
  const allowedFields = ["name", "muscleGroup", "category", "equipment", "difficulty", "instructions", "commonMistakes", "safetyTips", "caloriesBurnedPerMinute", "imageUrl", "videoUrl", "videoEmbedUrl", "youtubeUrl"];
  const update = {};
  for (const f of allowedFields) {
    if (req.body[f] !== undefined) update[f] = f === "name" || f === "muscleGroup" || f === "equipment" ? sanitizeString(req.body[f]) : req.body[f];
  }
  if (update.category && !CATEGORIES.includes(update.category)) return res.status(400).json({ error: `Category must be one of: ${CATEGORIES.join(", ")}` });
  if (update.difficulty && !DIFFICULTIES.includes(update.difficulty)) return res.status(400).json({ error: `Difficulty must be one of: ${DIFFICULTIES.join(", ")}` });
  update.updatedAt = new Date();
  const [ex] = await db.update(exercisesTable).set(update).where(eq(exercisesTable.id, req.params.id)).returning();
  if (!ex) return res.status(404).json({ error: "Exercise not found" });
  return res.json(ex);
});

exports.deleteExercise = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid exercise ID" });
  const [ex] = await db.delete(exercisesTable).where(eq(exercisesTable.id, req.params.id)).returning();
  if (!ex) return res.status(404).json({ error: "Exercise not found" });
  return res.json({ message: "Exercise deleted" });
});

exports.getMuscleGroups = asyncHandler(async (req, res) => {
  const data = await db.select({ muscleGroup: exercisesTable.muscleGroup }).from(exercisesTable).groupBy(exercisesTable.muscleGroup);
  return res.json(data.map((r) => r.muscleGroup).filter(Boolean));
});
