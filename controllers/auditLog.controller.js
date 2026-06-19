const { eq, desc, sql } = require("drizzle-orm");
const db = require("../db");
const { auditLogsTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { parsePagination } = require("../utils/validation");

exports.getAuditLogs = asyncHandler(async (req, res) => {
  const { userId, entity, action } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const conditions = [];
  if (userId) conditions.push(eq(auditLogsTable.userId, userId));
  if (entity) conditions.push(eq(auditLogsTable.entity, entity));
  if (action) conditions.push(eq(auditLogsTable.action, action));
  const where = conditions.length ? db.and(...conditions) : undefined;
  const [data, [{ count }]] = await Promise.all([
    db.select().from(auditLogsTable).where(where).limit(limit).offset(offset).orderBy(desc(auditLogsTable.createdAt)),
    db.select({ count: sql`count(*)` }).from(auditLogsTable).where(where),
  ]);
  return res.json({ data, pagination: { page: offset / limit + 1, limit, total: Number(count) } });
});

async function createAuditLog({ userId, action, entity, entityId, details, ipAddress }) {
  try {
    await db.insert(auditLogsTable).values({ userId, action, entity, entityId, details: details || {}, ipAddress });
  } catch { /* silently fail */ }
}

module.exports = { getAuditLogs: exports.getAuditLogs, createAuditLog };
