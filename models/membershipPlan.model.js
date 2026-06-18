const { pgTable, uuid, varchar, integer, numeric, text } = require("drizzle-orm/pg-core");

const membershipPlansTable = pgTable("membership_plans", {
  id: uuid("id").primaryKey().defaultRandom(),

  name: varchar("name", { length: 100 }).notNull(),

  durationDays: integer("duration_days").notNull(),

  price: numeric("price", { precision: 10, scale: 2 }).notNull(),

  description: text("description"),
});

module.exports = { membershipPlansTable };
