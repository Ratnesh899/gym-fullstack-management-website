const { pgTable, uuid, varchar, numeric, timestamp, text, integer, foreignKey } = require("drizzle-orm/pg-core");
const { gymsTable } = require("./gym.model");

const trainersTable = pgTable("trainers", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  firstName: varchar("first_name", { length: 55 }).notNull(),
  lastName: varchar("last_name", { length: 55 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  photo: text("photo"),
  specialization: varchar("specialization", { length: 100 }),
  certifications: text("certifications"),
  performanceScore: integer("performance_score").default(0),
  assignedMemberCount: integer("assigned_member_count").default(0),
  salary: numeric("salary", { precision: 10, scale: 2 }),
  hireDate: timestamp("hire_date").defaultNow().notNull(),
});

module.exports = { trainersTable };
