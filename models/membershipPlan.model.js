const { pgTable, uuid, varchar, integer, numeric, text, foreignKey } = require("drizzle-orm/pg-core");
const { gymsTable } = require("./gym.model");

const membershipPlansTable = pgTable("membership_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  durationDays: integer("duration_days").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
});

module.exports = { membershipPlansTable };
