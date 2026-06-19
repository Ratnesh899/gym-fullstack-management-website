const { eq, and, sql, desc } = require("drizzle-orm");
const db = require("../db");
const { classBookingsTable, classesTable, membersTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination } = require("../utils/validation");

exports.getClassBookings = asyncHandler(async (req, res) => {
  const { classId } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const conditions = [];
  if (classId) { if (!isValidUUID(classId)) return res.status(400).json({ error: "Invalid class ID" }); conditions.push(eq(classBookingsTable.classId, classId)); }
  const where = conditions.length ? and(...conditions) : undefined;
  const [data, [{ count }]] = await Promise.all([
    db.select().from(classBookingsTable).where(where).limit(limit).offset(offset).orderBy(desc(classBookingsTable.bookingDate)),
    db.select({ count: sql`count(*)` }).from(classBookingsTable).where(where),
  ]);
  return res.json({ data, pagination: { page: offset / limit + 1, limit, total: Number(count) } });
});

exports.createBooking = asyncHandler(async (req, res) => {
  requireFields(req.body, ["classId", "memberId"]);
  const { classId, memberId } = req.body;
  if (!isValidUUID(classId)) return res.status(400).json({ error: "Invalid class ID" });
  if (!isValidUUID(memberId)) return res.status(400).json({ error: "Invalid member ID" });
  const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, classId)).limit(1);
  if (!cls) return res.status(404).json({ error: "Class not found" });
  const [existing] = await db.select().from(classBookingsTable).where(and(eq(classBookingsTable.classId, classId), eq(classBookingsTable.memberId, memberId), eq(classBookingsTable.status, "confirmed"))).limit(1);
  if (existing) return res.status(409).json({ error: "Member already booked for this class" });
  const [{ count }] = await db.select({ count: sql`count(*)` }).from(classBookingsTable).where(and(eq(classBookingsTable.classId, classId), eq(classBookingsTable.status, "confirmed")));
  if (cls.capacity > 0 && Number(count) >= cls.capacity) return res.status(400).json({ error: "Class is full" });
  const [booking] = await db.insert(classBookingsTable).values({ classId, memberId }).returning();
  return res.status(201).json(booking);
});

exports.cancelBooking = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid booking ID" });
  const [booking] = await db.update(classBookingsTable).set({ status: "cancelled" }).where(eq(classBookingsTable.id, req.params.id)).returning();
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  return res.json(booking);
});

exports.deleteBooking = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid booking ID" });
  const [booking] = await db.delete(classBookingsTable).where(eq(classBookingsTable.id, req.params.id)).returning();
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  return res.json({ message: "Booking deleted" });
});
