const { eq } = require("drizzle-orm");
const db = require("../db");
const { gymsTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeString } = require("../utils/validation");

exports.getAllGyms = asyncHandler(async (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  const data = await db.select().from(gymsTable).limit(limit).offset(offset);
  const [{ count }] = await db.select({ count: db.fn.count() }).from(gymsTable);
  return res.json({ data, pagination: { limit, offset, total: Number(count) } });
});

exports.getGymById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid gym ID" });
  const [gym] = await db.select().from(gymsTable).where(eq(gymsTable.id, req.params.id));
  if (!gym) return res.status(404).json({ error: "Gym not found" });
  return res.json(gym);
});

exports.createGym = asyncHandler(async (req, res) => {
  requireFields(req.body, ["name", "email"]);
  const { name, email, phone, address, logo, gstNumber, website } = req.body;
  const [existing] = await db.select().from(gymsTable).where(eq(gymsTable.email, email)).limit(1);
  if (existing) return res.status(409).json({ error: "A gym with this email already exists" });
  const [gym] = await db.insert(gymsTable).values({
    name: sanitizeString(name), email: sanitizeString(email), phone: sanitizeString(phone),
    address, logo, gstNumber: sanitizeString(gstNumber), website: sanitizeString(website),
  }).returning();
  return res.status(201).json(gym);
});

exports.updateGym = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid gym ID" });
  const fields = ["name", "email", "phone", "address", "logo", "gstNumber", "website", "status"];
  const update = {};
  for (const f of fields) { if (req.body[f] !== undefined) update[f] = req.body[f]; }
  update.updatedAt = new Date();
  const [gym] = await db.update(gymsTable).set(update).where(eq(gymsTable.id, req.params.id)).returning();
  if (!gym) return res.status(404).json({ error: "Gym not found" });
  return res.json(gym);
});

exports.deleteGym = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid gym ID" });
  const [gym] = await db.delete(gymsTable).where(eq(gymsTable.id, req.params.id)).returning();
  if (!gym) return res.status(404).json({ error: "Gym not found" });
  return res.json({ message: "Gym deleted" });
});
