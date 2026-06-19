const { pgTable, uuid, varchar, text, integer, timestamp, foreignKey } = require("drizzle-orm/pg-core");
const { trainersTable } = require("./trainer.model");
const { gymsTable } = require("./gym.model");

const classesTable = pgTable("classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  trainerId: uuid("trainer_id")
    .references(() => trainersTable.id, { onDelete: "cascade" })
    .notNull(),
  schedule: timestamp("schedule").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  capacity: integer("capacity").default(20).notNull(),
});

module.exports = { classesTable };
