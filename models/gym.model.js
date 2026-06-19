const { pgTable, uuid, varchar, text, timestamp } = require("drizzle-orm/pg-core");

const gymsTable = pgTable("gyms", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  logo: text("logo"),
  gstNumber: varchar("gst_number", { length: 50 }),
  website: varchar("website", { length: 255 }),
  ownerId: uuid("owner_id"),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

module.exports = { gymsTable };
