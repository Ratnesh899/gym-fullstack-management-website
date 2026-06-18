const db = require("../db");
const { membersTable } = require("../models/member.model");
const { eq, or, ilike, sql } = require("drizzle-orm");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, isValidEmail, parsePagination, sanitizeBody } = require("../utils/validation");

exports.getAllMembers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const { limit, offset } = parsePagination(req.query);

  let whereClause;
  if (search) {
    const pattern = `%${search.trim()}%`;
    whereClause = or(
      ilike(membersTable.firstName, pattern),
      ilike(membersTable.lastName, pattern),
      ilike(membersTable.email, pattern),
      ilike(membersTable.phone, pattern)
    );
  }

  const [members, countResult] = await Promise.all([
    db
      .select()
      .from(membersTable)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(membersTable.joinDate),
    db
      .select({ count: sql`count(*)` })
      .from(membersTable)
      .where(whereClause),
  ]);

  const total = Number(countResult[0].count);
  return res.json({ data: members, pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.getMemberById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid member ID format" });
  }

  const [member] = await db
    .select()
    .from(membersTable)
    .where(eq(membersTable.id, req.params.id));

  if (!member) {
    return res.status(404).json({ error: "Member not found" });
  }

  return res.json(member);
});

exports.createMember = asyncHandler(async (req, res) => {
  requireFields(req.body, ["firstName", "lastName", "email"]);

  const sanitized = sanitizeBody(req.body, ["firstName", "lastName", "email", "phone", "gender", "address"]);
  const { firstName, lastName, email, phone, gender, address } = sanitized;
  const { dateOfBirth } = req.body;

  if (!firstName || !lastName || !email) {
    return res.status(400).json({ error: "firstName, lastName, and email must be non-empty strings" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const newMember = await db
    .insert(membersTable)
    .values({ firstName, lastName, email, phone, dateOfBirth, gender, address })
    .returning();

  return res.status(201).json({ message: "Member created successfully", member: newMember[0] });
});

exports.updateMember = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid member ID format" });
  }

  const sanitized = sanitizeBody(req.body, ["firstName", "lastName", "email", "phone", "gender", "address", "status"]);

  const updateData = {};
  for (const key of ["firstName", "lastName", "phone", "gender", "address", "status"]) {
    if (sanitized[key] !== undefined) updateData[key] = sanitized[key];
  }
  if (sanitized.email !== undefined) {
    if (!isValidEmail(sanitized.email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }
    updateData.email = sanitized.email;
  }
  if (req.body.dateOfBirth !== undefined) updateData.dateOfBirth = req.body.dateOfBirth;

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: "No valid fields provided for update" });
  }

  const [updatedMember] = await db
    .update(membersTable)
    .set(updateData)
    .where(eq(membersTable.id, req.params.id))
    .returning();

  if (!updatedMember) {
    return res.status(404).json({ error: "Member not found" });
  }

  return res.json({ message: "Member updated successfully", member: updatedMember });
});

exports.deleteMember = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid member ID format" });
  }

  const [deletedMember] = await db
    .delete(membersTable)
    .where(eq(membersTable.id, req.params.id))
    .returning();

  if (!deletedMember) {
    return res.status(404).json({ error: "Member not found" });
  }

  return res.json({ message: "Member deleted successfully", member: deletedMember });
});
