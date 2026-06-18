const { pgTable, uuid, varchar, text, date, timestamp } = require("drizzle-orm/pg-core");

const membersTable = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  firstName: varchar("first_name", { length: 55 }).notNull(),
  lastName: varchar("last_name", { length: 55 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  dateOfBirth: date("date_of_birth"),
  gender: varchar("gender", { length: 10 }),
  address: text("address"),
  joinDate: timestamp("join_date").defaultNow().notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
});

module.exports = { membersTable };
