const { pgTable, uuid, varchar, text, timestamp, boolean } = require("drizzle-orm/pg-core");
const { usersTable } = require("./user.model");
const { membersTable } = require("./member.model");

const notificationsTable = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .notNull(),
  memberId: uuid("member_id").references(() => membersTable.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  channel: varchar("channel", { length: 20 }).default("in_app").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  readAt: timestamp("read_at"),
  relatedId: uuid("related_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

module.exports = { notificationsTable };
