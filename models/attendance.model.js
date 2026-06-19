const { pgTable, uuid, timestamp, date, varchar, foreignKey } = require("drizzle-orm/pg-core");
const { membersTable } = require("./member.model");
const { gymsTable } = require("./gym.model");

const attendanceTable = pgTable("attendance", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  memberId: uuid("member_id")
    .references(() => membersTable.id, { onDelete: "cascade" })
    .notNull(),
  status: varchar("status", { length: 20 }).default("present").notNull(),
  checkIn: timestamp("check_in").defaultNow().notNull(),
  checkOut: timestamp("check_out"),
  date: date("date").defaultNow().notNull(),
});

module.exports = { attendanceTable };
