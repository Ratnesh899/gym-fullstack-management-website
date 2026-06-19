const { pgTable, uuid, varchar, text, timestamp, numeric, foreignKey } = require("drizzle-orm/pg-core");
const { membersTable } = require("./member.model");
const { membershipPlansTable } = require("./membershipPlan.model");
const { usersTable } = require("./user.model");
const { gymsTable } = require("./gym.model");

const paymentsTable = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  memberId: uuid("member_id").notNull().references(() => membersTable.id, { onDelete: "cascade" }),
  membershipPlanId: uuid("membership_plan_id").references(() => membershipPlansTable.id, { onDelete: "set null" }),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method", { length: 30 }).notNull(),
  upiTransactionId: varchar("upi_transaction_id", { length: 255 }),
  payerName: varchar("payer_name", { length: 100 }),
  payerUpiId: varchar("payer_upi_id", { length: 255 }),
  paymentStatus: varchar("payment_status", { length: 20 }).default("pending").notNull(),
  transactionId: varchar("transaction_id", { length: 255 }),
  paymentDate: timestamp("payment_date").defaultNow().notNull(),
  submittedAt: timestamp("submitted_at"),
  notes: text("notes"),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: uuid("verified_by").references(() => usersTable.id, { onDelete: "set null" }),
  paidAt: timestamp("paid_at"),
  paidBy: uuid("paid_by").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

module.exports = { paymentsTable };
