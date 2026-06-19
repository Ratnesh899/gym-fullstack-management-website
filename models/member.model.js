const { pgTable, uuid, varchar, text, date, timestamp, numeric, foreignKey } = require("drizzle-orm/pg-core");
const { gymsTable } = require("./gym.model");

const membersTable = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  firstName: varchar("first_name", { length: 55 }).notNull(),
  lastName: varchar("last_name", { length: 55 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  dateOfBirth: date("date_of_birth"),
  gender: varchar("gender", { length: 10 }),
  address: text("address"),
  photo: text("photo"),
  emergencyContact: varchar("emergency_contact", { length: 100 }),
  emergencyPhone: varchar("emergency_phone", { length: 20 }),
  medicalConditions: text("medical_conditions"),
  goals: text("goals"),
  height: numeric("height", { precision: 5, scale: 1 }),
  weight: numeric("weight", { precision: 5, scale: 1 }),
  bmi: numeric("bmi", { precision: 4, scale: 1 }),
  lastBmiUpdate: timestamp("last_bmi_update"),
  joinDate: timestamp("join_date").defaultNow().notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
});

module.exports = { membersTable };
