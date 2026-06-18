const { pgTable, uuid, varchar, numeric, timestamp } = require("drizzle-orm/pg-core");

const trainersTable = pgTable("trainers", {
  id: uuid("id").primaryKey().defaultRandom(),

  firstName: varchar("first_name", { length: 55 }).notNull(),

  lastName: varchar("last_name", { length: 55 }).notNull(),

  email: varchar("email", { length: 255 }).notNull().unique(),

  phone: varchar("phone", { length: 20 }),

  specialization: varchar("specialization", { length: 100 }),

  salary: numeric("salary", { precision: 10, scale: 2 }),

  hireDate: timestamp("hire_date").defaultNow().notNull(),
});

module.exports = { trainersTable };
