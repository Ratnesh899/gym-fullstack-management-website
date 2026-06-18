const db = require("../db");
const { attendanceTable } = require("../models/attendance.model");
const { membersTable } = require("../models/member.model");
const { eq, and, sql } = require("drizzle-orm");
const asyncHandler = require("../utils/asyncHandler");
const { isValidUUID, parsePagination, requireExists } = require("../utils/validation");

exports.getMemberAttendance = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.memberId)) {
    return res.status(400).json({ error: "memberId must be a valid UUID" });
  }

  const { limit, offset } = parsePagination(req.query);

  const [attendance, countResult] = await Promise.all([
    db
      .select()
      .from(attendanceTable)
      .where(eq(attendanceTable.memberId, req.params.memberId))
      .limit(limit)
      .offset(offset)
      .orderBy(attendanceTable.checkIn),
    db
      .select({ count: sql`count(*)` })
      .from(attendanceTable)
      .where(eq(attendanceTable.memberId, req.params.memberId)),
  ]);

  const total = Number(countResult[0].count);
  return res.json({ data: attendance, pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.checkIn = asyncHandler(async (req, res) => {
  const { memberId } = req.body;

  if (!memberId) {
    return res.status(400).json({ error: "memberId is required" });
  }

  if (!isValidUUID(memberId)) {
    return res.status(400).json({ error: "memberId must be a valid UUID" });
  }

  await requireExists(db, membersTable, memberId, "Member");

  const today = sql`CURRENT_DATE`;
  const [existingCheckIn] = await db
    .select()
    .from(attendanceTable)
    .where(
      and(
        eq(attendanceTable.memberId, memberId),
        eq(attendanceTable.date, today),
        sql`${attendanceTable.checkOut} IS NULL`
      )
    );

  if (existingCheckIn) {
    return res.status(409).json({
      error: "Member is already checked in today",
      attendance: existingCheckIn,
    });
  }

  const [record] = await db
    .insert(attendanceTable)
    .values({ memberId })
    .returning();

  return res.status(201).json({ message: "Check-in successful", attendance: record });
});

exports.checkOut = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Attendance ID must be a valid UUID" });
  }

  const [record] = await db
    .select()
    .from(attendanceTable)
    .where(eq(attendanceTable.id, req.params.id));

  if (!record) {
    return res.status(404).json({ error: "Attendance record not found" });
  }

  if (record.checkOut) {
    return res.status(409).json({ error: "Already checked out", attendance: record });
  }

  const [updatedRecord] = await db
    .update(attendanceTable)
    .set({ checkOut: sql`NOW()` })
    .where(eq(attendanceTable.id, req.params.id))
    .returning();

  return res.json({ message: "Check-out successful", attendance: updatedRecord });
});
