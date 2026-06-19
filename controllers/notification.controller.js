const { eq, and, sql, desc } = require("drizzle-orm");
const db = require("../db");
const { notificationsTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeString } = require("../utils/validation");

exports.getUserNotifications = asyncHandler(async (req, res) => {
  const userId = req.params.userId || req.user?.id;
  if (!userId) return res.status(400).json({ error: "User ID required" });
  const { limit, offset } = parsePagination(req.query);
  const [data, [{ count }]] = await Promise.all([
    db.select().from(notificationsTable).where(eq(notificationsTable.userId, userId))
      .limit(limit).offset(offset).orderBy(desc(notificationsTable.createdAt)),
    db.select({ count: sql`count(*)` }).from(notificationsTable).where(eq(notificationsTable.userId, userId)),
  ]);
  return res.json({ data, pagination: { page: offset / limit + 1, limit, total: Number(count) } });
});

exports.markAsRead = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid notification ID" });
  const [n] = await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.id, req.params.id)).returning();
  if (!n) return res.status(404).json({ error: "Notification not found" });
  return res.json(n);
});

exports.markAllAsRead = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  await db.update(notificationsTable).set({ isRead: true }).where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)));
  return res.json({ message: "All notifications marked as read" });
});

exports.createNotification = asyncHandler(async (req, res) => {
  requireFields(req.body, ["userId", "type", "title", "message"]);
  const { userId, type, title, message, channel, relatedId } = req.body;
  const [n] = await db.insert(notificationsTable).values({
    userId, type, title: sanitizeString(title), message, channel: channel || "in_app", relatedId,
  }).returning();
  return res.status(201).json(n);
});

exports.deleteNotification = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid notification ID" });
  const [n] = await db.delete(notificationsTable).where(eq(notificationsTable.id, req.params.id)).returning();
  if (!n) return res.status(404).json({ error: "Notification not found" });
  return res.json({ message: "Notification deleted" });
});
