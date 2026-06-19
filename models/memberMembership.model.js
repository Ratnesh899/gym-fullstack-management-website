const { pgTable, uuid, timestamp, varchar, foreignKey } = require("drizzle-orm/pg-core");
const { membersTable } = require("./member.model");
const { membershipPlansTable } = require("./membershipPlan.model");
const { gymsTable } = require("./gym.model");

const memberMembershipsTable = pgTable("member_memberships", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  memberId: uuid("member_id")
    .references(() => membersTable.id, { onDelete: "cascade" })
    .notNull(),
  planId: uuid("plan_id")
    .references(() => membershipPlansTable.id, { onDelete: "restrict" })
    .notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date").notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
});

module.exports = { memberMembershipsTable };
