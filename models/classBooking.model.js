const { pgTable, uuid, timestamp, varchar, foreignKey } = require("drizzle-orm/pg-core");
const { classesTable } = require("./class.model");
const { membersTable } = require("./member.model");

const classBookingsTable = pgTable("class_bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  classId: uuid("class_id")
    .references(() => classesTable.id, { onDelete: "cascade" })
    .notNull(),
  memberId: uuid("member_id")
    .references(() => membersTable.id, { onDelete: "cascade" })
    .notNull(),
  bookingDate: timestamp("booking_date").defaultNow().notNull(),
  status: varchar("status", { length: 20 }).default("confirmed").notNull(),
});

module.exports = { classBookingsTable };
