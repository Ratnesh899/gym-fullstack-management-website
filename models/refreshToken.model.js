const { pgTable, uuid, varchar, text, timestamp } = require("drizzle-orm/pg-core");
const { usersTable } = require("./user.model");

const refreshTokensTable = pgTable("refresh_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

module.exports = { refreshTokensTable };
