const { pgTable, uuid, timestamp, date } = require("drizzle-orm/pg-core");
const { membersTable } = require("./member.model");

const attendanceTable = pgTable("attendance", {
  id: uuid("id").primaryKey().defaultRandom(),
  memberId: uuid("member_id")
    .references(() => membersTable.id, { onDelete: "cascade" })
    .notNull(),
  checkIn: timestamp("check_in").defaultNow().notNull(),
  checkOut: timestamp("check_out"),
  date: date("date").defaultNow().notNull(),
});

module.exports = { attendanceTable };
